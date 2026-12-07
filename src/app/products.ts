// بيانات المتجر الأساسية. المنتجات والأسعار بتيجي من قاعدة البيانات عن طريق /api/catalog
// (تتعدل من لوحة التحكم /admin)، مش من الكود.

export const SITE = {
  name: 'فيوتشر لاب',
  phone: '201000412617',
  phoneLocal: '01000412617',
  area: 'الدقهلية: مركز بلقاس والقرى التابعة له',
  draft: false,
};

export interface Category { id: string; name: string; icon: string; sort: number; }

export interface Product {
  id: number; slug: string; cat: string; name: string; brand: string;
  price: number; unit: string; desc: string; specs: string[];
  img: string; imgNote: string; stock: boolean; from: boolean; hidden: boolean; sort: number;
}

export interface BundleLine { slug: string; name: string; qty: number; price: number; line: number; }

export interface Bundle {
  id: number; slug: string; name: string; cam_type: string; cam_count: number;
  note: string; img: string; lines: BundleLine[]; total: number;
}
