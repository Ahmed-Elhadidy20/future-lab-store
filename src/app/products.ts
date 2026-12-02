// ===== عدّل المنتجات هنا (Edit products here) =====
// cat: cctv | laptops | computers | parts | services
// price / old بالجنيه المصري. old اختياري (بيظهر الخصم). price: null = "السعر عند الطلب"
// img: مسار الصورة داخل public/img أو "" . badge: "جديد" | "الأكثر مبيعاً" | "" . stock: true/false
export const SITE = {
  name: 'فيوتشر لاب',
  phone: '201000412617',
  phoneLocal: '01000412617',
  area: 'الدقهلية: مركز بلقاس والقرى التابعة له',
  draft: true, // خليها false لما تخلص إضافة منتجاتك الحقيقية
};

export interface Category { id: string; name: string; icon: string; img: string; sub: string[]; }
export interface Product {
  id: number; cat: string; name: string; brand: string; price: number | null; old: number | null;
  badge: string; stock: boolean; rating: number; reviews: number; img: string; desc: string;
}

export const CATS: Category[] = [
  { id: 'cctv', img: 'img/p7508684.jpg', name: 'كاميرات مراقبة', icon: '📹', sub: ['باقات كاملة', 'كاميرات', 'أجهزة تسجيل', 'هارد ديسك'] },
  { id: 'laptops', img: 'img/p8534385.jpg', name: 'لابتوبات', icon: '💻', sub: ['للدراسة', 'للعمل', 'جيمنج'] },
  { id: 'computers', img: 'img/p7172661.jpg', name: 'كمبيوترات', icon: '🖥️', sub: ['مكتبي', 'تجميعات', 'شاشات'] },
  { id: 'parts', img: 'img/p29711663.jpg', name: 'ملحقات وشبكات', icon: '🔌', sub: ['رام وهارد', 'راوتر وشبكات', 'كابلات وشواحن'] },
  { id: 'services', img: 'img/p7639373.jpg', name: 'صيانة وخدمات', icon: '🛠️', sub: ['صيانة لابتوب', 'تركيب كاميرات', 'معاينة'] },
];

export const PRODUCTS: Product[] = [
  { id: 1, cat: 'cctv', name: 'باقة 2 كاميرا 2 ميجا + DVR 4 قنوات + هارد 500 جيجا (شامل التركيب)', brand: 'مثال', price: 4200, old: null, badge: 'جديد', stock: true, rating: 4.5, reviews: 12, img: 'img/p7508684.jpg', desc: 'سعر مقترح مؤقت. تشمل الكابلات والباور والمشاهدة على الموبايل والتركيب.' },
  { id: 2, cat: 'cctv', name: 'باقة 4 كاميرات 2 ميجا + DVR 4 قنوات + هارد 1 تيرا (شامل التركيب)', brand: 'مثال', price: 5500, old: 6200, badge: 'الأكثر مبيعاً', stock: true, rating: 4.7, reviews: 31, img: 'img/p29866272.jpg', desc: 'سعر مقترح مؤقت. مناسبة للمنازل والمحلات.' },
  { id: 3, cat: 'cctv', name: 'باقة 8 كاميرات 2 ميجا + DVR 8 قنوات + هارد 1 تيرا (شامل التركيب)', brand: 'مثال', price: 9500, old: 10500, badge: '', stock: true, rating: 4.6, reviews: 18, img: 'img/p30692441.jpg', desc: 'سعر مقترح مؤقت. للفيلات والمحلات الكبيرة.' },
  { id: 4, cat: 'laptops', name: 'لابتوب (اسم المنتج هنا)', brand: 'مثال', price: null, old: null, badge: 'جديد', stock: true, rating: 0, reviews: 0, img: 'img/p8534385.jpg', desc: 'المواصفات تتحط هنا.' },
  { id: 5, cat: 'laptops', name: 'لابتوب للدراسة (مثال)', brand: 'مثال', price: null, old: null, badge: '', stock: true, rating: 0, reviews: 0, img: 'img/p7888648.jpg', desc: 'المواصفات تتحط هنا.' },
  { id: 6, cat: 'computers', name: 'كمبيوتر مكتبي (مثال)', brand: 'مثال', price: null, old: null, badge: '', stock: true, rating: 0, reviews: 0, img: 'img/p7172661.jpg', desc: 'المواصفات تتحط هنا.' },
  { id: 7, cat: 'computers', name: 'تجميعة كمبيوتر (مثال)', brand: 'مثال', price: null, old: null, badge: '', stock: false, rating: 0, reviews: 0, img: 'img/p34338616.jpg', desc: 'المواصفات تتحط هنا.' },
  { id: 8, cat: 'parts', name: 'هارد ديسك مراقبة 1 تيرا (مثال)', brand: 'مثال', price: null, old: null, badge: '', stock: true, rating: 0, reviews: 0, img: 'img/p32920312.jpg', desc: 'التفاصيل هنا.' },
  { id: 9, cat: 'parts', name: 'راوتر واي فاي (مثال)', brand: 'مثال', price: null, old: null, badge: '', stock: true, rating: 0, reviews: 0, img: 'img/p29711663.jpg', desc: 'التفاصيل هنا.' },
  { id: 10, cat: 'services', name: 'صيانة لابتوب / كمبيوتر', brand: 'فيوتشر لاب', price: null, old: null, badge: 'خدمة', stock: true, rating: 0, reviews: 0, img: 'img/p7639373.jpg', desc: 'فحص، تغيير هارد/رام، فورمات وبرامج، تنظيف. السعر بعد الفحص.' },
  { id: 11, cat: 'services', name: 'معاينة في الموقع (بلقاس والقرى)', brand: 'فيوتشر لاب', price: 300, old: null, badge: 'خدمة', stock: true, rating: 0, reviews: 0, img: 'img/p13072973.jpg', desc: 'سعر مقترح مؤقت. تتخصم لو تم التركيب.' },
];
