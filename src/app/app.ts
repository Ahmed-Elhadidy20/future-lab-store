import { Component, OnInit, computed, effect, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SITE, Bundle, Category, Product } from './products';
import { fetchBundles, fetchCatalog } from './api';
import { RevealDirective } from './reveal.directive';

@Component({
  selector: 'app-root',
  imports: [RevealDirective, NgTemplateOutlet],
  templateUrl: './app.html',
})
export class App implements OnInit {
  site = SITE;

  products = signal<Product[]>([]);
  cats = signal<Category[]>([]);
  bundles = signal<Bundle[]>([]);
  loading = signal(true);
  loadError = signal('');

  cat = signal('all');
  query = signal('');
  maxPrice = signal<number | null>(null);
  brandSel = signal<string[]>([]);
  stockOnly = signal(false);
  sort = signal('');
  detail = signal<Product | null>(null);
  cartOpen = signal(false);
  cart = signal<Record<string, number>>(JSON.parse(localStorage.getItem('fl_cart_v2') || '{}'));
  toast = signal('');

  brands = computed(() => [...new Set(this.products().map((p) => p.brand).filter((b) => !!b))]);

  constructor() {
    effect(() => localStorage.setItem('fl_cart_v2', JSON.stringify(this.cart())));
  }

  async ngOnInit() {
    try {
      const [catalog, bundles] = await Promise.all([fetchCatalog(), fetchBundles()]);
      this.products.set(catalog.products);
      this.cats.set(catalog.categories);
      this.bundles.set(bundles);
    } catch {
      this.loadError.set('مش قادرين نحمّل المنتجات دلوقتي. جرّب تحديث الصفحة أو كلّمنا على واتساب.');
    } finally {
      this.loading.set(false);
    }
  }

  filtered = computed(() => {
    const q = this.query().trim();
    let l = this.products().filter(
      (p) =>
        (this.cat() === 'all' || p.cat === this.cat()) &&
        (!q || (p.name + p.desc + p.brand).includes(q)) &&
        (!this.maxPrice() || p.price <= this.maxPrice()!) &&
        (!this.brandSel().length || this.brandSel().includes(p.brand)) &&
        (!this.stockOnly() || p.stock),
    );
    const s = this.sort();
    if (s === 'pa') l = [...l].sort((a, b) => a.price - b.price);
    if (s === 'pd') l = [...l].sort((a, b) => b.price - a.price);
    if (s === 'na') l = [...l].sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    return l;
  });

  catName = computed(() => this.cats().find((c) => c.id === this.cat())?.name ?? 'كل المنتجات');
  title = computed(() => `${this.catName()} (${this.filtered().length})`);

  cartItems = computed(() => {
    const bySlug = new Map(this.products().map((p) => [p.slug, p]));
    return Object.entries(this.cart())
      .map(([slug, n]) => ({ p: bySlug.get(slug), n }))
      .filter((x): x is { p: Product; n: number } => !!x.p);
  });
  count = computed(() => this.cartItems().reduce((a, b) => a + b.n, 0));
  total = computed(() => this.cartItems().reduce((a, b) => a + b.p.price * b.n, 0));

  waLink = computed(() => {
    const items = this.cartItems();
    const msg =
      'طلب جديد من متجر فيوتشر لاب:\n' +
      items.map((x) => `- ${x.p.name} × ${x.n} (${this.f(x.p.price * x.n)} جنيه)`).join('\n') +
      (this.total() ? `\nالإجمالي: ${this.f(this.total())} جنيه` : '') +
      '\n(الإجمالي مش شامل التركيب)\nالاسم والعنوان (بلقاس/القرية):';
    return `https://wa.me/${SITE.phone}?text=${encodeURIComponent(msg)}`;
  });

  f(n: number) {
    return n.toLocaleString('en');
  }
  icon(c: string) {
    return this.cats().find((x) => x.id === c)?.icon ?? '📦';
  }
  askLink(p: Product) {
    return `https://wa.me/${SITE.phone}?text=${encodeURIComponent('عاوز أسأل عن: ' + p.name)}`;
  }
  bundleAsk(b: Bundle) {
    return `https://wa.me/${SITE.phone}?text=${encodeURIComponent('عاوز أسأل عن: ' + b.name)}`;
  }

  setCat(c: string) {
    this.cat.set(c);
    setTimeout(() => document.getElementById('shopTop')?.scrollIntoView({ behavior: 'smooth' }), 30);
  }
  search(v: string) {
    this.query.set(v);
    this.cat.set('all');
    document.getElementById('shopTop')?.scrollIntoView({ behavior: 'smooth' });
  }
  toggleBrand(b: string) {
    this.brandSel.update((l) => (l.includes(b) ? l.filter((x) => x !== b) : [...l, b]));
  }
  setMax(v: string) {
    this.maxPrice.set(v ? +v : null);
  }

  add(p: Product, n = 1) {
    this.cart.update((c) => ({ ...c, [p.slug]: (c[p.slug] || 0) + n }));
    this.toast.set('اتضاف للعربة ✓');
    setTimeout(() => this.toast.set(''), 1500);
  }
  addBundle(b: Bundle) {
    this.cart.update((c) => {
      const o = { ...c };
      for (const l of b.lines) o[l.slug] = (o[l.slug] || 0) + l.qty;
      return o;
    });
    this.toast.set('اتضافت الباقة للعربة ✓');
    setTimeout(() => this.toast.set(''), 1500);
  }
  chg(p: Product, d: number) {
    this.cart.update((c) => {
      const n = (c[p.slug] || 0) + d;
      const o = { ...c };
      if (n <= 0) delete o[p.slug];
      else o[p.slug] = n;
      return o;
    });
  }
}
