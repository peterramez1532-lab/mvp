
export type ProductKind = "ebook" | "pdf_document" | "powerpoint" | "template" | "resource" | "course";
export type ProductStatus = "draft" | "pending" | "published" | "rejected";
export type Product = {
  id: string; title: string; description: string; price: number; currency: string;
  kind: ProductKind; cover_url: string | null; status: ProductStatus;
  created_at: string; creator_id: string; creator_name?: string;
  rejection_reason?: string | null; category_id?: string | null; qr_enabled?: boolean;
};
export type Category = { id: string; name: string; slug: string };
export const PRODUCT_KIND_LABELS: Record<ProductKind,string> = {
  ebook:"كتاب إلكتروني", pdf_document:"مستند PDF", powerpoint:"عرض PowerPoint",
  template:"قالب", resource:"مورد رقمي", course:"كورس"
};
export const PRODUCT_STATUS_LABELS: Record<ProductStatus,string> = {
  draft:"مسودة", pending:"قيد المراجعة", published:"منشور", rejected:"مرفوض"
};
