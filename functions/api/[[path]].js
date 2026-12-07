// Future Lab store API — rebuilt from the live deployment contract on 2026-12-06.
// Column names live in COL below; if the production D1 schema differs, this is the only
// place that needs editing.

const COL = {
  fromFlag: "from_flag",
  imgNote: "img_note",
};

const enc = new TextEncoder();

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function b64url(bytes) {
  let s = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (const b of arr) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function hmac(payload, secret) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(payload))));
}

const TTL_MS = 7 * 24 * 3600 * 1000;

async function makeToken(user, secret) {
  const payload = user + "." + Date.now();
  return b64url(enc.encode(payload)) + "." + (await hmac(payload, secret));
}

async function verifyToken(token, secret) {
  if (!token || !token.includes(".")) return null;
  const [b, sig] = token.split(".");
  let payload;
  try {
    payload = atob(b.replace(/-/g, "+").replace(/_/g, "/"));
  } catch (e) {
    return null;
  }
  if ((await hmac(payload, secret)) !== sig) return null;
  const [user, ts] = payload.split(".");
  if (!user || !ts || Date.now() - Number(ts) > TTL_MS) return null;
  return user;
}

const num = (v, d = 0) => (v === null || v === undefined || v === "" || isNaN(Number(v)) ? d : Number(v));
const bool = (v) => (v === true || v === 1 || v === "1" || v === "true" ? 1 : 0);

function productOut(r) {
  let specs = [];
  try {
    specs = JSON.parse(r.specs || "[]");
  } catch (e) {}
  return {
    id: r.id,
    slug: r.slug,
    cat: r.cat,
    name: r.name,
    brand: r.brand || "",
    price: num(r.price),
    unit: r.unit || "",
    desc: r.desc || "",
    specs,
    img: r.img || "",
    imgNote: r[COL.imgNote] || "",
    stock: !!r.stock,
    from: !!r[COL.fromFlag],
    hidden: !!r.hidden,
    sort: num(r.sort),
  };
}

function productRow(p) {
  return {
    slug: p.slug,
    cat: p.cat,
    name: p.name,
    brand: p.brand || "",
    price: num(p.price),
    unit: p.unit || "",
    desc: p.desc || "",
    specs: JSON.stringify(Array.isArray(p.specs) ? p.specs : []),
    img: p.img || "",
    img_note: p.imgNote || "",
    stock: bool(p.stock),
    from_flag: bool(p.from),
    hidden: bool(p.hidden),
    sort: num(p.sort),
  };
}

function bundleOut(b, prods) {
  const byslug = {};
  for (const p of prods) byslug[p.slug] = p;
  const spec = [
    [b.camera_slug, num(b.cam_count, 1)],
    [b.recorder_slug, 1],
    [b.power_slug, 1],
    ["cable-100m", num(b.cable_qty)],
    [b.hdd_slug, num(b.hdd_qty)],
    ["bnc-connector", num(b.bnc_qty)],
    ["dc-connector", num(b.dc_qty)],
    ["junction-box", num(b.box_qty)],
  ];
  const lines = [];
  let total = 0;
  for (const [slug, qty] of spec) {
    if (!slug || !qty) continue;
    const p = byslug[slug];
    if (!p) continue;
    const line = p.price * qty;
    total += line;
    lines.push({ slug, name: p.name, qty, price: p.price, line });
  }
  const cam = byslug[b.camera_slug];
  return {
    id: b.id,
    slug: b.slug,
    name: b.name,
    cam_type: b.cam_type || "",
    cam_count: num(b.cam_count),
    note: b.note || "",
    img: (cam && cam.img) || b.img || "",
    lines,
    total,
  };
}

async function allProducts(env, onlyVisible) {
  const sql =
    "SELECT * FROM products" + (onlyVisible ? " WHERE hidden = 0" : "") + " ORDER BY sort, id";
  const { results } = await env.DB.prepare(sql).all();
  return (results || []).map(productOut);
}

async function allCategories(env, onlyVisible) {
  const sql =
    "SELECT * FROM categories" + (onlyVisible ? " WHERE hidden = 0" : "") + " ORDER BY sort, id";
  const { results } = await env.DB.prepare(sql).all();
  return results || [];
}

async function allBundles(env, onlyVisible) {
  const sql = "SELECT * FROM bundles" + (onlyVisible ? " WHERE hidden = 0" : "") + " ORDER BY sort, id";
  const { results } = await env.DB.prepare(sql).all();
  const prods = await allProducts(env, false);
  return (results || []).map((b) => bundleOut(b, prods));
}

function parseBody(request) {
  return request.json().catch(() => null);
}

const TABLE = { products: "products", categories: "categories", bundles: "bundles" };

async function upsert(env, table, body) {
  if (table === "products") {
    const r = productRow(body);
    const keys = Object.keys(r);
    if (body.id) {
      await env.DB.prepare(
        `UPDATE products SET ${keys.map((k) => `"${k}" = ?`).join(", ")} WHERE id = ?`
      )
        .bind(...keys.map((k) => r[k]), body.id)
        .run();
      return body.id;
    }
    const res = await env.DB.prepare(
      `INSERT INTO products (${keys.map((k) => `"${k}"`).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`
    )
      .bind(...keys.map((k) => r[k]))
      .run();
    return res.meta && res.meta.last_row_id;
  }
  if (table === "categories") {
    const c = {
      id: body.id || body.slug,
      name: body.name || "",
      icon: body.icon || "📦",
      sort: num(body.sort),
      hidden: bool(body.hidden),
      locked: bool(body.locked),
    };
    await env.DB.prepare(
      `INSERT INTO categories (id, name, icon, sort, hidden, locked) VALUES (?,?,?,?,?,?)
       ON CONFLICT(id) DO UPDATE SET name=excluded.name, icon=excluded.icon, sort=excluded.sort,
       hidden=excluded.hidden, locked=excluded.locked`
    )
      .bind(c.id, c.name, c.icon, c.sort, c.hidden, c.locked)
      .run();
    return c.id;
  }
  if (table === "bundles") {
    const b = {
      slug: body.slug,
      name: body.name || "",
      cam_type: body.cam_type || "",
      cam_count: num(body.cam_count),
      camera_slug: body.camera_slug || "",
      recorder_slug: body.recorder_slug || "",
      power_slug: body.power_slug || "",
      cable_qty: num(body.cable_qty),
      hdd_slug: body.hdd_slug || "",
      hdd_qty: num(body.hdd_qty),
      bnc_qty: num(body.bnc_qty),
      dc_qty: num(body.dc_qty),
      box_qty: num(body.box_qty),
      hidden: bool(body.hidden),
      sort: num(body.sort),
      note: body.note || "",
    };
    const keys = Object.keys(b);
    if (body.id) {
      await env.DB.prepare(
        `UPDATE bundles SET ${keys.map((k) => `"${k}" = ?`).join(", ")} WHERE id = ?`
      )
        .bind(...keys.map((k) => b[k]), body.id)
        .run();
      return body.id;
    }
    const res = await env.DB.prepare(
      `INSERT INTO bundles (${keys.map((k) => `"${k}"`).join(", ")}) VALUES (${keys.map(() => "?").join(", ")})`
    )
      .bind(...keys.map((k) => b[k]))
      .run();
    return res.meta && res.meta.last_row_id;
  }
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const seg = url.pathname.replace(/^\/api\/?/, "").split("/").filter(Boolean);
  const method = request.method.toUpperCase();
  const secret = env.ADMIN_PASSWORD || env.SESSION_SECRET || "dev-only";

  // ---------- public ----------
  if (seg[0] === "catalog" && method === "GET") {
    const [products, cats] = await Promise.all([
      allProducts(env, true),
      allCategories(env, true),
    ]);
    const categories = cats.map((c) => ({ id: c.id, name: c.name, icon: c.icon, sort: c.sort }));
    return json({ products, categories });
  }
  if (seg[0] === "bundles" && method === "GET") {
    return json({ bundles: await allBundles(env, true) });
  }
  if (seg[0] === "img" && method === "GET") {
    const key = seg.slice(1).join("/");
    const row = await env.DB.prepare("SELECT mime, data FROM uploads WHERE key = ?").bind(key).first();
    if (!row) return new Response("not found", { status: 404 });
    const bin = Uint8Array.from(atob(row.data), (c) => c.charCodeAt(0));
    return new Response(bin, {
      headers: { "content-type": row.mime || "application/octet-stream", "cache-control": "public, max-age=31536000" },
    });
  }

  // ---------- admin ----------
  if (seg[0] !== "admin") return json({ error: "not_found" }, 404);

  if (seg[1] === "login" && method === "POST") {
    const body = (await parseBody(request)) || {};
    const user = String(body.username || "").trim();
    const pass = String(body.password || "");
    if (user !== (env.ADMIN_USER || "admin") || pass !== (env.ADMIN_PASSWORD || "")) {
      return json({ error: "bad_credentials" }, 401);
    }
    return json({ token: await makeToken(user, secret) });
  }

  const auth = (request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const who = await verifyToken(auth, secret);
  if (!who) return json({ error: "unauthorized" }, 401);

  // upload: { dataUrl } -> { url }
  if (seg[1] === "upload" && method === "POST") {
    const body = await parseBody(request);
    const dataUrl = body && body.dataUrl;
    const m = /^data:([^;]+);base64,([\s\S]*)$/.exec(dataUrl || "");
    if (!m) return json({ error: "bad_data_url" }, 400);
    const mime = m[1];
    // production returns a bare 32-hex key served at /api/img/<key>
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    const key = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    await env.DB.prepare("INSERT INTO uploads (key, mime, data, created_at) VALUES (?,?,?,?)")
      .bind(key, mime, m[2], Date.now())
      .run();
    return json({ url: "/api/img/" + key });
  }

  const table = TABLE[seg[1]];
  if (!table) return json({ error: "not_found" }, 404);

  if (method === "GET") {
    if (table === "products") return json({ products: await allProducts(env, false) });
    if (table === "categories") return json({ categories: await allCategories(env, false) });
    const { results } = await env.DB.prepare("SELECT * FROM bundles ORDER BY sort, id").all();
    return json({ bundles: results || [] });
  }
  if (method === "POST" || method === "PUT") {
    const body = await parseBody(request);
    if (!body) return json({ error: "bad_body" }, 400);
    if (seg[1] === "categories" && body.locked) return json({ error: "locked" }, 400);
    const id = await upsert(env, table, body);
    return json({ ok: true, id });
  }
  if (method === "DELETE") {
    const id = url.searchParams.get("id");
    if (!id) return json({ error: "missing_id" }, 400);
    const col = table === "categories" ? "id" : "id";
    await env.DB.prepare(`DELETE FROM ${table} WHERE ${col} = ?`).bind(id).run();
    return json({ ok: true });
  }

  return json({ error: "not_found" }, 404);
}
