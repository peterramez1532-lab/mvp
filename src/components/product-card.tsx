
import Link from "next/link";
import { ArrowUpLeft, FileText, GraduationCap, Layers3, Package } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCover } from "@/components/product-cover";

const icons = {
  ebook: FileText,
  template: Layers3,
  course: GraduationCap,
  resource: Package,
  pdf_document: FileText,
  powerpoint: FileText,
};

const labels = {
  ebook: "كتاب إلكتروني",
  template: "قالب",
  course: "كورس",
  resource: "مورد رقمي",
  pdf_document: "ملف PDF",
  powerpoint: "عرض تقديمي",
};

export function ProductCard({ product }: { product: Product }) {
  const Icon = icons[product.kind] || FileText;

  return (
    <article className="card overflow-hidden group">
      <div className="h-44 relative">
        <ProductCover
          src={product.cover_url}
          alt={product.title}
          className="w-full h-full"
          iconSize={30}
        />

        <span className="absolute top-4 right-4 text-xs font-bold bg-white/90 px-3 py-1.5 rounded-full">
          {labels[product.kind] || "منتج رقمي"}
        </span>
      </div>

      <div className="p-5">
        <div className="text-xs text-muted mb-2">
          {product.creator_name || "صانع محتوى"}
        </div>

        <h3 className="font-extrabold text-lg leading-8 min-h-[56px] group-hover:text-brand transition">
          {product.title}
        </h3>

        <p className="text-sm text-muted leading-7 mt-2 min-h-[50px]">
          {product.description}
        </p>

        <div className="flex items-center justify-between mt-5 pt-4 border-t border-line">
          <div className="font-extrabold text-lg">
            {product.price}{" "}
            <span className="text-xs text-muted">
              {product.currency || "EGP"}
            </span>
          </div>

          <Link
            href={`/product/${product.id}`}
            className="text-brand text-sm font-bold flex items-center gap-1"
          >
            التفاصيل <ArrowUpLeft size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
