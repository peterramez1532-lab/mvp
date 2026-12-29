
import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { createClient } from "@/lib/supabase/server";
import { DeleteProductButton } from "@/components/delete-product-button";
import { CreatorActivate } from "@/components/creator-activate";
import {
  PackagePlus,
  Clock3,
  CheckCircle2,
  XCircle,
  FilePlus2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  PRODUCT_KIND_LABELS,
  PRODUCT_STATUS_LABELS,
  type Product,
  type ProductStatus,
} from "@/lib/types";
import { SubmitProductButton } from "@/components/submit-product-button";
import { QrCodeCard } from "@/components/qr-code-card";

export const dynamic = "force-dynamic";

const statusStyle: Record<ProductStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  pending: "bg-amber-50 text-amber-700",
  published: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
};

type DashboardStat = {
  Icon: LucideIcon;
  label: string;
  value: number;
};

export default async function CreatorDashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: roles } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id);

  const isCreator = (roles ?? []).some(
    (role) => role.role === "creator"
  );

  let products: Product[] = [];
  let error = "";

  if (isCreator) {
    const { data, error: queryError } = await supabase
      .from("products")
      .select(
        "id,title,description,price,currency,kind,cover_path,status,created_at,creator_id,rejection_reason,category_id,qr_enabled"
      )
      .eq("creator_id", user.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      error = queryError.message;
    } else {
      products = (data ?? []).map((product) => ({
        ...product,
        cover_url: product.cover_path ?? null,
      })) as Product[];
    }
  }

  const count = (status: ProductStatus) =>
    products.filter((product) => product.status === status).length;

  const stats: DashboardStat[] = [
    {
      Icon: PackagePlus,
      label: "كل المنتجات",
      value: products.length,
    },
    {
      Icon: CheckCircle2,
      label: "منشورة",
      value: count("published"),
    },
    {
      Icon: Clock3,
      label: "قيد المراجعة",
      value: count("pending"),
    },
    {
      Icon: XCircle,
      label: "مرفوضة",
      value: count("rejected"),
    },
  ];

  return (
    <>
      <Navbar />

      <main className="container py-10 min-h-[70vh]">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="text-brand text-sm font-bold">
              مساحة صانع المحتوى
            </div>
            <h1 className="text-3xl font-extrabold mt-2">
              لوحة تحكم Creator
            </h1>
            <p className="text-sm text-muted mt-2">
              إدارة منتجاتك ومتابعة حالة المراجعة والنشر.
            </p>
          </div>

          <Link href="/dashboard" className="btn btn-outline">
            لوحة الحساب
          </Link>
        </div>

        {!isCreator ? (
          <div className="mt-8">
            <CreatorActivate />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-9">
              {stats.map(({ Icon, label, value }) => (
                <div className="card p-5" key={label}>
                  <Icon className="text-brand" size={22} />
                  <div className="text-sm text-muted mt-3">
                    {label}
                  </div>
                  <div className="text-3xl font-extrabold mt-1">
                    {value}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mt-10 mb-5">
              <h2 className="text-xl font-extrabold">منتجاتي</h2>
              <Link
                href="/dashboard/creator/new"
                className="btn btn-primary"
              >
                <FilePlus2 size={17} /> إضافة منتج
              </Link>
            </div>

            {error ? (
              <div className="card p-5 text-red-600">{error}</div>
            ) : products.length ? (
              <div className="space-y-3">
                {products.map((product) => (
                  <article
                    key={product.id}
                    className="card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-extrabold">
                          {product.title}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[product.status]}`}
                        >
                          {PRODUCT_STATUS_LABELS[product.status]}
                        </span>
                      </div>

                      <div className="text-xs text-muted mt-2 flex flex-wrap gap-x-4 gap-y-1">
                        <span>{PRODUCT_KIND_LABELS[product.kind]}</span>
                        <span>
                          {product.price} {product.currency}
                        </span>

                        {product.qr_enabled && (
                          <span className="rounded-full bg-blue-50 text-blue-800 px-2 py-1 font-bold">
                            QR متاح
                          </span>
                        )}

                        <span>
                          {new Date(product.created_at).toLocaleDateString(
                            "ar-EG"
                          )}
                        </span>
                      </div>

                      {product.status === "published" &&
                        product.qr_enabled && (
                          <div className="mt-4 max-w-xl">
                            <QrCodeCard
                              value={`/qr/product/${product.id}`}
                              title="QR Code الخاص بمنتجك المنشور"
                              description="امسح الرمز لعرض اسم المنتج واسمك وتفاصيل المنتج المنشور. يمكنك تحميله وطباعته."
                              fileName={`k-space-product-${product.id}-qr.png`}
                            />
                          </div>
                        )}

                      {product.status === "rejected" &&
                        product.rejection_reason && (
                          <p className="text-sm text-red-700 mt-3">
                            سبب الرفض: {product.rejection_reason}
                          </p>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {(product.status === "draft" ||
                        product.status === "rejected") && (
                        <>
                          <Link
                            href={`/dashboard/creator/${product.id}/edit`}
                            className="btn btn-outline text-sm"
                          >
                            تعديل
                          </Link>

                          <SubmitProductButton id={product.id} />
                        </>
                      )}

                      <DeleteProductButton id={product.id} />
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="card p-10 text-center">
                <div className="font-extrabold">
                  لم تضف أي منتجات حتى الآن
                </div>
                <p className="text-sm text-muted mt-2">
                  ابدأ بإضافة أول منتج رقمي وأرسله للمراجعة.
                </p>
                <Link
                  href="/dashboard/creator/new"
                  className="btn btn-primary mt-5"
                >
                  إضافة أول منتج
                </Link>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
