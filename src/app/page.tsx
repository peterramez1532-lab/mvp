import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, PackagePlus, ShoppingBag, UserRound } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/login");
  const name=user.user_metadata?.full_name || user.email || "مستخدم";
  return <><Navbar/><main className="container py-12 min-h-[70vh]"><div className="flex flex-wrap items-center justify-between gap-4"><div><div className="text-brand text-sm font-bold">مساحتك الشخصية</div><h1 className="text-3xl font-extrabold mt-2">أهلًا، {name}</h1><p className="text-muted mt-2">حسابك جاهز. الخطوة التالية هي إعداد ملفات المنتجات وإدارة الطلبات.</p></div><form action="/auth/signout" method="post"><button className="btn btn-outline"><LogOut size={17}/> تسجيل الخروج</button></form></div>
  <div className="grid md:grid-cols-3 gap-5 mt-10"><div className="card p-6"><UserRound className="text-brand"/><h2 className="font-extrabold mt-4">ملف الحساب</h2><p className="text-sm text-muted mt-2">البريد: {user.email}</p></div><div className="card p-6"><PackagePlus className="text-brand"/><h2 className="font-extrabold mt-4">منتجاتي</h2><p className="text-sm text-muted mt-2">أنشئ منتجاتك الرقمية وتابع المراجعة والنشر.</p><Link href="/dashboard/creator" className="text-brand text-sm font-bold mt-3 inline-block">فتح لوحة Creator ←</Link></div><div className="card p-6"><ShoppingBag className="text-brand"/><h2 className="font-extrabold mt-4">مكتبتي</h2><p className="text-sm text-muted mt-2">تابع مشترياتك ورموز QR الخاصة بالملفات التي دفعت ثمنها.</p><Link href="/my-purchases" className="text-brand text-sm font-bold mt-3 inline-block">فتح مشترياتي ←</Link></div></div>
  <div className="mt-8 rounded-2xl bg-[#EEF1F6] p-6"><h2 className="font-extrabold">حسابك متصل بنجاح</h2><p className="text-sm text-muted leading-7 mt-2">يمكنك إدارة حسابك أو الانتقال إلى لوحة صانع المحتوى لإضافة منتجات رقمية وإرسالها للمراجعة.</p><Link href="/explore" className="btn btn-primary mt-4">تصفّح المحتوى</Link></div></main></>;
}