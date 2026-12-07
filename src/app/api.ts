import { Bundle, Category, Product } from './products';

export interface Catalog { products: Product[]; categories: Category[]; }

export async function fetchCatalog(): Promise<Catalog> {
  const r = await fetch('/api/catalog');
  if (!r.ok) throw new Error('catalog ' + r.status);
  const d = await r.json();
  return { products: d.products ?? [], categories: d.categories ?? [] };
}

export async function fetchBundles(): Promise<Bundle[]> {
  const r = await fetch('/api/bundles');
  if (!r.ok) throw new Error('bundles ' + r.status);
  const d = await r.json();
  return d.bundles ?? [];
}
