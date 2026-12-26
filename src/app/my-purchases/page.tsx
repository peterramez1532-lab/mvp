import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { QrCodeCard } from "@/components/qr-code-card";
import { createClient } from "@/lib/supabase/server";
export const dynamic = "force-dynamic";
export default async function MyPurchasesPage() {
 const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser(); if (!user) redirect("/login");
 const { data: purchases, error } = await supabase.from("purchase_access").select("id,access_token,buyer_name,creator_name,product_title,created_at").eq("buyer_id", user.id).eq("payment_status", "paid").order("created_at", { ascending: false });
 return <><Navbar/><main className="container py-10 min-h-[65vh]"><h1 className="text-3xl font-extrabold">مشترياتي و QR Code</h1><p className="text-sm text-muted mt-2 mb-7">يظهر رمز الوصول بعد تأكيد الدفع فقط. احتفظ بالرمز ولا تشاركه مع الآخرين.</p>{error ? <div className="card p-5 text-red-600">{error.message}</div> : purchases?.length ? <div className="space-y-4">{purchases.map(p => <div key={p.id} className="card p-5"><div className="font-extrabold text-lg mb-4">{p.product_title}</div><QrCodeCard value={`/qr/purchase/${p.access_token}`} title="QR Code الخاص بعملية شرائك" description={`الملف: ${p.product_title} · Creator: ${p.creator_name} · المشتري: ${p.buyer_name}`} fileName={`k-space-purchase-${p.id}-qr.png`}/></div>)}</div> : <div className="card p-8 text-center text-muted">لا توجد مشتريات مدفوعة مرتبطة بحسابك حتى الآن.</div>}</main><Footer/></>;
}
