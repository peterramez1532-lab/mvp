
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { createClient } from "@/lib/supabase/server";
import { AdminReviewActions } from "@/components/admin-review-actions";
import { PRODUCT_KIND_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  if (!(roles ?? []).some((role) => role.role === "admin")) {
    redirect("/dashboard");
  }

  const { data: products, error } = await supabase
    .from("products")
    .select(
      "id,title,description,price,currency,kind,created_at,creator_id"
    )
    .eq("status", "pending")
    .order("submitted_at", { ascending: true });

  const productList = products ?? [];

  const creatorIds = [
    ...new Set(productList.map((product) => product.creator_id)),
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
    profiles.map((profile) => [profile.id, profile.full_name])
  );

  const productIds = productList.map((product) => product.id);

  const assets = productIds.length
    ? (
        await supabase
          .from("product_assets")
          .select("product_id,storage_path,original_name")
          .in("product_id", productIds)
      ).data ?? []
    : [];

  const assetByProduct = new Map(
    assets.map((asset) => [asset.product_id, asset])
  );

  return (
    <>
      <Navbar />

      <main className="container py-10 min-h-[70vh]">
        <h1 className="text-3xl font-extrabold">مراجعة المنتجات</h1>

        <p className="text-sm text-muted mt-2 mb-8">
          اعتماد المنتجات لنشرها في السوق أو رفضها مع تسجيل السبب.
        </p>

        {error ? (
          <div className="card p-5 text-red-600">{error.message}</div>
        ) : productList.length ? (
          <div className="space-y-4">
            {productList.map((product) => {
              const asset = assetByProduct.get(product.id);

              return (
                <article key={product.id} className="card p-6">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <h2 className="font-extrabold text-xl">
                        {product.title}
                      </h2>

                      <p className="text-sm text-muted mt-1">
                        {names.get(product.creator_id) || "صانع محتوى"} ·{" "}
                        {
                          PRODUCT_KIND_LABELS[
                            product.kind as keyof typeof PRODUCT_KIND_LABELS
                          ]
                        }{" "}
                        · {product.price} {product.currency}
                      </p>
                    </div>

                    <span className="text-xs rounded-full bg-amber-50 text-amber-700 px-3 py-1 h-fit">
                      قيد المراجعة
                    </span>
                  </div>

                  <p className="text-sm leading-8 mt-4 whitespace-pre-wrap">
                    {product.description}
                  </p>

                  <p className="text-xs text-muted mt-2">
                    الملف: {asset?.original_name || "غير مرفق"}
                  </p>

                  <AdminReviewActions
                    id={product.id}
                    filePath={asset?.storage_path}
                  />
                </article>
              );
            })}
          </div>
        ) : (
          <div className="card p-10 text-center">
            لا توجد منتجات بانتظار المراجعة.
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}
