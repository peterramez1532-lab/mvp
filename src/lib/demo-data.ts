import type { Product } from "./types";

export const demoProducts: Product[] = [
  { id: "demo-1", title: "دليل تصميم العروض التقديمية", description: "قوالب وأفكار عملية لبناء عروض تقديمية واضحة وجذابة.", price: 180, currency: "EGP", kind: "template", cover_url: null, status: "published", created_at: "2026-01-10", creator_id: "demo", creator_name: "Nour Studio" },
  { id: "demo-2", title: "أساسيات إدارة المشروعات", description: "محتوى تعليمي منظم يساعدك على فهم مبادئ إدارة المشروعات.", price: 240, currency: "EGP", kind: "ebook", cover_url: null, status: "published", created_at: "2026-01-12", creator_id: "demo", creator_name: "Learn Lab" },
  { id: "demo-3", title: "Excel من البداية إلى التطبيق", description: "موارد تدريبية وتمارين تطبيقية لتطوير مهاراتك في Excel.", price: 320, currency: "EGP", kind: "course", cover_url: null, status: "published", created_at: "2026-01-15", creator_id: "demo", creator_name: "Skill House" },
  { id: "demo-4", title: "حزمة أدوات الباحث", description: "ملفات مساعدة لتنظيم المراجع والملاحظات وخطة البحث.", price: 95, currency: "EGP", kind: "resource", cover_url: null, status: "published", created_at: "2026-01-18", creator_id: "demo", creator_name: "Research Corner" }
];