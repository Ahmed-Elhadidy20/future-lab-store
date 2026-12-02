import { Component, computed, signal, effect } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CATS, PRODUCTS, SITE, Product } from './products';
import { RevealDirective } from './reveal.directive';

@Component({
  selector: 'app-root',
  imports: [RevealDirective, NgTemplateOutlet],
  templateUrl: './app.html',
})
export class App {
  site = SITE;
  cats = CATS;
  products = PRODUCTS;

  cat = signal('all');
  query = signal('');
  maxPrice = signal<number | null>(null);
  brandSel = signal<string[]>([]);
  stockOnly = signal(false);
  sort = signal('');
  detail = signal<Product | null>(null);
  cartOpen = signal(false);
  menuCat = signal<string | null>(null);
  cart = signal<Record<number, number>>(JSON.parse(localStorage.getItem('fl_cart') || '{}'));
  toast = signal('');

  brands = [...new Set(PRODUCTS.map((p) => p.brand))];
  deals = PRODUCTS.filter((p) => p.old || p.badge === 'الأكثر مبيعاً');

  constructor() {
    effect(() => localStorage.setItem('fl_cart', JSON.stringify(this.cart())));
  }

  filtered = computed(() => {
    const q = this.query().trim();
    let l = PRODUCTS.filter(
      (p) =>
        (this.cat() === 'all' || p.cat === this.cat()) &&
        (!q || (p.name + p.desc + p.brand).includes(q)) &&
        (!this.maxPrice() || (p.price !== null && p.price <= this.maxPrice()!)) &&
        (!this.brandSel().length || this.brandSel().includes(p.brand)) &&
        (!this.stockOnly() || p.stock),
    );
    const s = this.sort();
    if (s === 'pa') l = [...l].sort((a, b) => (a.price ?? 1e9) - (b.price ?? 1e9));
    if (s === 'pd') l = [...l].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    if (s === 'r') l = [...l].sort((a, b) => b.rating - a.rating);
    return l;
  });

  title = computed(
    () => (this.cat() === 'all' ? 'كل المنتجات' : CATS.find((c) => c.id === this.cat())!.name) + ` (${this.filtered().length})`,
  );

  cartItems = computed(() =>
    Object.entries(this.cart())
      .map(([id, n]) => ({ p: PRODUCTS.find((x) => x.id === +id)!, n }))
      .filter((x) => x.p),
  );
  count = computed(() => this.cartItems().reduce((a, b) => a + b.n, 0));
  total = computed(() => this.cartItems().reduce((a, b) => a + (b.p.price ? b.p.price * b.n : 0), 0));
  hasUnpriced = computed(() => this.cartItems().some((x) => !x.p.price));

  waLink = computed(() => {
    const items = this.cartItems();
    const msg =
      'طلب جديد من متجر فيوتشر لاب:\n' +
      items.map((x) => `- ${x.p.name} × ${x.n}` + (x.p.price ? ` (${this.f(x.p.price * x.n)} جنيه)` : '')).join('\n') +
      (this.total() ? `\nالإجمالي التقريبي: ${this.f(this.total())} جنيه` : '') +
      '\nالاسم والعنوان (بلقاس/القرية):';
    return `https://wa.me/${SITE.phone}?text=${encodeURIComponent(msg)}`;
  });

  f(n: number) { return n.toLocaleString('en'); }
  icon(c: string) { return CATS.find((x) => x.id === c)?.icon ?? '📦'; }
  disc(p: Product) { return p.old && p.price ? Math.round((1 - p.price / p.old) * 100) : 0; }
  stars(p: Product) { const r = Math.round(p.rating); return '★'.repeat(r) + '☆'.repeat(5 - r); }
  askLink(p: Product) { return `https://wa.me/${SITE.phone}?text=${encodeURIComponent('عاوز أسأل عن: ' + p.name)}`; }

  setCat(c: string) {
    this.cat.set(c);
    this.menuCat.set(null);
    setTimeout(() => document.getElementById('shopTop')?.scrollIntoView({ behavior: 'smooth' }), 30);
  }
  search(v: string) { this.query.set(v); this.cat.set('all'); document.getElementById('shopTop')?.scrollIntoView({ behavior: 'smooth' }); }
  toggleBrand(b: string) { this.brandSel.update((l) => (l.includes(b) ? l.filter((x) => x !== b) : [...l, b])); }
  setMax(v: string) { this.maxPrice.set(v ? +v : null); }

  add(p: Product) {
    this.cart.update((c) => ({ ...c, [p.id]: (c[p.id] || 0) + 1 }));
    this.toast.set('اتضاف للعربة ✓');
    setTimeout(() => this.toast.set(''), 1500);
  }
  chg(p: Product, d: number) {
    this.cart.update((c) => {
      const n = (c[p.id] || 0) + d;
      const o = { ...c };
      if (n <= 0) delete o[p.id]; else o[p.id] = n;
      return o;
    });
  }
}
