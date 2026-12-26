import { notFound, redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { createClient } from "@/lib/supabase/server";
import { FileCheck2, UserRound } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function PurchaseQrPage({ params }: { params: Promise<{ token: string }> }) {
 const { token } = await params; const supabase = await createClient();
 const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
 const { data: purchase } = await supabase.from("purchase_access").select("id,buyer_id,buyer_name,creator_name,product_title,product_id,payment_status").eq("access_token", token).eq("buyer_id", user.id).eq("payment_status", "paid").maybeSingle();
 if (!purchase) notFound();
 const { data: asset } = await supabase.from("product_assets").select("storage_path,original_name").eq("product_id", purchase.product_id).eq("is_preview", false).limit(1).maybeSingle();
 let downloadUrl = "";
 if (asset?.storage_path) { const { data } = await supabase.storage.from("product-files").createSignedUrl(asset.storage_path, 60 * 5); downloadUrl = data?.signedUrl || ""; }
 return <><Navbar/><main className="container py-12 min-h-[65vh] max-w-2xl"><div className="card p-7 md:p-9"><div className="w-14 h-14 rounded-2xl bg-green-50 text-green-700 grid place-items-center"><FileCheck2 size={30}/></div><div className="text-xs font-bold text-brand mt-5">K SPACE · عملية شراء مؤكدة</div><h1 className="text-2xl font-extrabold mt-2">{purchase.product_title}</h1><div className="space-y-3 mt-6 text-sm"><p className="rounded-xl bg-surface p-4">اسم الملف: <b>{asset?.original_name || purchase.product_title}</b></p><p className="rounded-xl bg-surface p-4 flex items-center gap-2"><UserRound size={17}/> اسم Creator: <b>{purchase.creator_name}</b></p><p className="rounded-xl bg-surface p-4">اسم المشتري: <b>{purchase.buyer_name}</b></p></div>{downloadUrl ? <a href={downloadUrl} className="btn btn-primary inline-flex mt-7" target="_blank" rel="noreferrer">فتح / تحميل الملف</a> : <p className="text-sm text-red-600 mt-6">تعذر إنشاء رابط الملف. تأكد من صلاحيات Storage ووجود الملف.</p>}<p className="text-xs text-muted mt-5">رابط الملف مؤقت وآمن. يجب تسجيل الدخول بحساب المشتري الأصلي لفتح صفحة QR.</p></div></main><Footer/></>;
}
