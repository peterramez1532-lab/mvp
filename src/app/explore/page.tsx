
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  let products: Product[] = [];
  let loadError = "";

  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("products")
      .select(
        "id,title,description,price,currency,kind,cover_path,status,created_at,creator_id"
      )
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error) throw error;

    const rows = data ?? [];

    const creatorIds = [
      ...new Set(rows.map((product) => product.creator_id)),
    ];

    const profiles = creatorIds.length
      ? (
          await supabase
            .from("profiles")
            .select("id,full_name")
            .in("id", creatorIds)
        ).data ?? []
      : [];

    const names = new Map(
      profiles.map((profile) => [
        profile.id,
        profile.full_name,
      ])
    );

    products = rows.map((product) => ({
      ...product,
      cover_url: product.cover_path,
      creator_name:
        names.get(product.creator_id) || "صانع محتوى",
    }));
  } catch (error) {
    loadError =
      error instanceof Error
        ? error.message
        : "تعذر تحميل المنتجات.";
  }

  return (
    <>
      <Navbar />

      <main className="container py-12 min-h-[65vh]">
        <div className="max-w-2xl">
          <div className="text-brand text-sm font-bold">
            اكتشف
          </div>

          <h1 className="text-4xl font-extrabold mt-2">
            كل المحتوى في مكان واحد
          </h1>

          <p className="text-muted leading-8 mt-3">
            تصفّح موارد تعليمية ورقمية من صناع محتوى مستقلين.
          </p>
        </div>

        <div className="mt-8 flex gap-3 max-w-xl">
          <div className="relative flex-1">
            <Search
              className="absolute right-4 top-3.5 text-muted"
              size={18}
            />

            <input
              className="input pr-11"
              placeholder="ابحث عن كتاب أو مورد..."
              disabled
            />
          </div>

          <span className="btn btn-outline text-muted">
            قريبًا
          </span>
        </div>

        <div className="flex justify-between items-center mt-10 mb-5">
          <h2 className="font-extrabold text-xl">
            المنتجات المنشورة
          </h2>

          <span className="text-sm text-muted">
            {products.length} منتج
          </span>
        </div>

        {loadError ? (
          <div className="card p-6 text-red-600 text-sm">
            تعذر تحميل السوق: {loadError}. تأكد من تنفيذ ملفات SQL وإعداد متغيرات Supabase.
          </div>
        ) : products.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="card p-10 text-center">
            <div className="font-extrabold">
              لا توجد منتجات منشورة بعد
            </div>

            <p className="text-sm text-muted mt-2">
              ستظهر المنتجات هنا بعد مراجعتها واعتمادها من الإدارة.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
