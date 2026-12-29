
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCover } from "@/components/product-cover";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_KIND_LABELS, type ProductKind } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      "id,title,description,price,currency,kind,category_id,creator_id,qr_enabled,cover_path"
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error || !product) notFound();

  const [{ data: profile }, { data: categoryRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name")
      .eq("id", product.creator_id)
      .maybeSingle(),

    product.category_id
      ? supabase
          .from("categories")
          .select("name")
          .eq("id", product.category_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const creator = profile?.full_name || "صانع محتوى";
  const category = categoryRow?.name || "محتوى رقمي";

  return (
    <>
      <Navbar />

      <main className="container py-12 min-h-[65vh]">
        <Link
          href="/explore"
          className="text-sm text-muted flex items-center gap-2"
        >
          <ArrowRight size={16} />
          العودة للاكتشاف
        </Link>

        <div className="grid lg:grid-cols-[1fr_360px] gap-10 mt-7">
          <div>
            <ProductCover
              src={product.cover_path}
              alt={product.title}
              className="h-72 w-full rounded-[28px]"
              iconSize={72}
            />

            <div className="mt-8">
              <span className="text-brand text-sm font-bold">
                تفاصيل المنتج · {category} ·{" "}
                {PRODUCT_KIND_LABELS[product.kind as ProductKind]}
              </span>

              <h1 className="text-3xl font-extrabold mt-2">
                {product.title}
              </h1>

              <p className="text-muted leading-9 mt-4 whitespace-pre-wrap">
                {product.description}
              </p>

              <div className="mt-8 card p-6">
                <h2 className="font-extrabold text-lg">
                  ماذا ستحصل عليه؟
                </h2>

                <div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm text-muted">
                  <span className="flex gap-2">
                    <CheckCircle2 className="text-green-600" size={18} />
                    تفاصيل واضحة عن المنتج
                  </span>

                  <span className="flex gap-2">
                    <CheckCircle2 className="text-green-600" size={18} />
                    ملف رقمي خاص وآمن
                  </span>
                </div>
              </div>
            </div>
          </div>

          <aside className="card p-6 h-fit">
            <div className="text-sm text-muted">صانع المحتوى</div>
            <div className="font-extrabold mt-1">{creator}</div>

            <div className="border-t border-line my-5" />

            <div className="text-sm text-muted">السعر</div>

            <div className="text-3xl font-extrabold mt-1">
              {product.price}{" "}
              <span className="text-sm text-muted">
                {product.currency}
              </span>
            </div>

            <div className="mt-6 rounded-xl border border-line bg-surface p-4">
              <div className="font-bold text-sm">
                طريقة الوصول بعد الشراء
              </div>

              <p className="text-xs text-muted leading-6 mt-2">
                {product.qr_enabled
                  ? "هذا المنتج يدعم خيار الاستلام عبر QR Code. سيظهر الاختيار للمشتري عند تفعيل نظام الدفع وإتمام الطلب."
                  : "هذا المنتج متاح حاليًا بطريقة الوصول العادية فقط؛ لم يفعّل صانع المحتوى خيار QR."}
              </p>
            </div>

            <button
              disabled
              className="btn bg-gray-200 text-gray-500 w-full mt-4 cursor-not-allowed"
            >
              الشراء غير متاح بعد
            </button>

            <p className="text-xs text-muted leading-6 mt-4 flex gap-2">
              <ShieldCheck size={17} className="shrink-0" />
              سيتم تنفيذ الدفع والتحميل بعد إطلاق المرحلة المخصصة للشراء.
              لا يتم تحصيل أي مبالغ الآن.
            </p>
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}
