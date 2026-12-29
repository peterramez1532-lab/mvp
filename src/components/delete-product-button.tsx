
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2 } from "lucide-react";

export function DeleteProductButton({ id }: { id: string }) {
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm("هل أنت متأكد من حذف المنتج نهائيًا؟")) return;

    setBusy(true);

    try {
      const supabase = createClient();

      // 1. معرفة المستخدم الحالي
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("يجب تسجيل الدخول أولًا.");
      }

      // 2. التأكد من وجود المنتج ومعرفة صاحبه
      const { data: product, error: productError } = await supabase
        .from("products")
        .select("id, title, creator_id")
        .eq("id", id)
        .maybeSingle();

      if (productError) throw productError;

      if (!product) {
        throw new Error("المنتج غير موجود أو ليس لديك صلاحية الوصول إليه.");
      }

      console.log("DELETE DEBUG:", {
        currentUserId: user.id,
        creatorId: product.creator_id,
        productId: product.id,
        isOwner: user.id === product.creator_id,
      });

      // 3. تنفيذ الحذف
      const { data, error } = await supabase
        .from("products")
        .delete()
        .eq("id", id)
        .select("id");

      if (error) {
        console.error("DELETE ERROR:", error);
        throw new Error(
          `فشل الحذف: ${error.message}\nCode: ${error.code}\nDetails: ${error.details || "لا يوجد"}`
        );
      }

      if (!data || data.length === 0) {
        throw new Error(
          `لم يتم حذف المنتج.\nالمستخدم الحالي: ${user.id}\nصاحب المنتج: ${product.creator_id}\nراجع صلاحيات DELETE في Supabase.`
        );
      }

      alert("تم حذف المنتج بنجاح.");
      router.refresh();
      window.location.reload();

    } catch (error) {
      console.error("PRODUCT DELETE FAILED:", error);
      alert(
        error instanceof Error
          ? error.message
          : "حدث خطأ غير معروف أثناء الحذف."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={busy}
      className="btn border border-red-200 text-red-600 hover:bg-red-50 text-sm disabled:opacity-50"
    >
      <Trash2 size={16} />
      {busy ? "جاري الحذف..." : "حذف"}
    </button>
  );
}
