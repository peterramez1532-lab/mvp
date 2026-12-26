
import { redirect } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { createClient } from "@/lib/supabase/server";
import { ProductCreateForm } from "@/components/product-create-form";
export const dynamic="force-dynamic";
export default async function NewCreatorProductPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:roles}=await supabase.from("user_roles").select("role").eq("user_id",user.id);
 if(!(roles||[]).some(r=>r.role==="creator"))redirect("/dashboard/creator");
 const {data:categories,error}=await supabase.from("categories").select("id,name,slug").eq("is_active",true).order("name");
 return <><Navbar/><main className="container py-10 max-w-3xl"><Link href="/dashboard/creator" className="text-sm text-brand font-bold">العودة إلى لوحة Creator</Link><h1 className="text-3xl font-extrabold mt-4">إضافة منتج جديد</h1><p className="text-sm text-muted leading-7 mt-2 mb-7">بعد رفع الملف سيتم إرسال المنتج تلقائيًا إلى الإدارة للمراجعة. لن يظهر في السوق قبل الموافقة.</p>{error?<div className="card p-5 text-red-600">تعذر تحميل التصنيفات: {error.message}</div>:<ProductCreateForm categories={categories||[]}/>}</main><Footer/></>;
}
