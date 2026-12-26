import Link from "next/link";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ProductEditForm } from "@/components/product-edit-form";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditCreatorProduct({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Keep the database error separate from the empty result. Previously both
  // cases fell through to notFound(), making RLS/permission issues look like 404s.
  const { data: product, error: productError } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  const pageMessage = (title: string, message: string) => (
    <>
      <Navbar />
      <main className="container py-10 max-w-3xl min-h-[70vh]">
        <div className="card p-7">
          <h1 className="text-2xl font-extrabold">{title}</h1>
          <p className="text-sm text-muted leading-8 mt-3">{message}</p>
          <Link href="/dashboard/creator" className="btn btn-primary mt-6">
            العودة إلى لوحة Creator
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );

  if (productError) {
    return pageMessage(
      "تعذر تحميل المنتج",
      `حدث خطأ أثناء قراءة بيانات المنتج من قاعدة البيانات: ${productError.message}. تحقق من صلاحيات SELECT وسياسات RLS على جدول products.`,
    );
  }

  if (!product) {
    return pageMessage(
      "المنتج غير متاح",
      "لم يتم العثور على المنتج بهذا الرابط، أو أن حسابك الحالي لا يملك صلاحية رؤيته. تأكد أنك مسجل بالحساب الذي أنشأ المنتج.",
    );
  }

  if (product.creator_id !== user.id) {
    return pageMessage(
      "ليس لديك صلاحية تعديل هذا المنتج",
      "يمكن لصانع المحتوى تعديل المنتجات التي أنشأها من حسابه فقط.",
    );
  }

  if (!["draft", "rejected"].includes(product.status)) {
    return pageMessage(
      "التعديل غير متاح حاليًا",
      product.status === "published"
        ? "هذا المنتج منشور بالفعل. لا يمكن تعديل المنتج المنشور من هذه الصفحة حاليًا."
        : "هذا المنتج قيد المراجعة ولا يمكن تعديله حتى تنتهي المراجعة.",
    );
  }

  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id,name,slug")
    .eq("is_active", true)
    .order("name");

  return (
    <>
      <Navbar />
      <main className="container py-10 max-w-3xl min-h-[70vh]">
        <Link href="/dashboard/creator" className="text-sm text-brand font-bold">
          العودة إلى لوحة Creator
        </Link>
        <h1 className="text-3xl font-extrabold mt-4">تعديل المنتج</h1>
        <p className="text-sm text-muted mt-2 mb-7">
          يمكنك تعديل المسودات والمنتجات المرفوضة. بعد التعديل أرسل المنتج مرة أخرى للمراجعة.
        </p>
        {categoriesError ? (
          <div className="card p-5 text-red-600 mb-5">
            تعذر تحميل التصنيفات: {categoriesError.message}
          </div>
        ) : null}
        <ProductEditForm
          product={{ ...product, cover_url: product.cover_path } as Product}
          categories={categories || []}
        />
      </main>
      <Footer />
    </>
  );
}
