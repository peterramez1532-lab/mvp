
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product, ProductKind } from "@/lib/types";
import { PRODUCT_KIND_LABELS } from "@/lib/types";
export function ProductEditForm({product,categories}:{product:Product;categories:Category[]}){
 const [title,setTitle]=useState(product.title),[description,setDescription]=useState(product.description),[category,setCategory]=useState(product.category_id||""),[kind,setKind]=useState<ProductKind>(product.kind),[price,setPrice]=useState(String(product.price)),[currency,setCurrency]=useState(product.currency),[cover,setCover]=useState(product.cover_url||""),[qrEnabled,setQrEnabled]=useState(Boolean(product.qr_enabled)),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 const router=useRouter();
 async function save(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{
  const {error}=await createClient().from("products").update({title:title.trim(),description:description.trim(),category_id:category||null,kind,price:Number(price),currency,cover_path:cover.trim()||null,qr_enabled:qrEnabled,updated_at:new Date().toISOString()}).eq("id",product.id);
  if(error)throw error;router.push("/dashboard/creator");router.refresh();
 }catch(e){setError(e instanceof Error?e.message:"تعذر تحديث المنتج.");}finally{setBusy(false);}}
 return <form onSubmit={save} className="card p-6 md:p-8 space-y-5">
  <div><label className="label">عنوان المنتج</label><input className="input" required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)}/></div>
  <div><label className="label">الوصف</label><textarea className="input min-h-32" required value={description} onChange={e=>setDescription(e.target.value)}/></div>
  <div className="grid md:grid-cols-2 gap-4"><div><label className="label">التصنيف</label><select className="input" value={category} onChange={e=>setCategory(e.target.value)}><option value="">بدون تصنيف</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div><div><label className="label">نوع المنتج</label><select className="input" value={kind} onChange={e=>setKind(e.target.value as ProductKind)}>{Object.entries(PRODUCT_KIND_LABELS).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div></div>
  <div className="rounded-2xl border border-line bg-surface p-4"><label className="flex items-center justify-between gap-4 cursor-pointer"><span><span className="block font-bold">إتاحة المنتج عبر QR Code</span><span className="block text-xs text-muted mt-1">يمكن للمشتري اختيار الوصول برمز QR بعد الشراء.</span></span><input type="checkbox" checked={qrEnabled} onChange={e=>setQrEnabled(e.target.checked)} className="h-5 w-5 accent-[#172544]" /></label></div>
  <div className="grid md:grid-cols-2 gap-4"><div><label className="label">السعر</label><input className="input" type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)}/></div><div><label className="label">العملة</label><select className="input" value={currency} onChange={e=>setCurrency(e.target.value)}><option value="EGP">EGP</option><option value="USD">USD</option></select></div></div>
  <div><label className="label">رابط الغلاف</label><input className="input" type="url" value={cover} onChange={e=>setCover(e.target.value)}/></div>
  {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={busy} className="btn btn-primary">{busy?"جارٍ الحفظ...":"حفظ التعديلات"}</button>
 </form>;
}
