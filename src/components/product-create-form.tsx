
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category, ProductKind } from "@/lib/types";
import { PRODUCT_KIND_LABELS } from "@/lib/types";

const MAX_FILE_BYTES=50*1024*1024;
const allowed:Record<string,string[]> = {
  pdf:["application/pdf"],
  ppt:["application/vnd.ms-powerpoint"],
  pptx:["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
  zip:["application/zip","application/x-zip-compressed","application/octet-stream"]
};
function validateFile(file:File){
  const ext=file.name.split(".").pop()?.toLowerCase()||"";
  if(!Object.prototype.hasOwnProperty.call(allowed,ext)) return "نوع الملف غير مسموح. ارفع PDF أو PPT أو PPTX أو ZIP.";
  if(file.size<=0 || file.size>MAX_FILE_BYTES) return "حجم الملف يجب ألا يتجاوز 50 ميجابايت.";
  if(file.type && !allowed[ext].includes(file.type) && !(ext==="zip" && file.type==="")) return "نوع الملف لا يتطابق مع امتداده.";
  return "";
}
export function ProductCreateForm({categories}:{categories:Category[]}) {
  const router=useRouter();
  const [title,setTitle]=useState(""); const [description,setDescription]=useState("");
  const [category,setCategory]=useState(categories[0]?.id||""); const [kind,setKind]=useState<ProductKind>("ebook");
  const [price,setPrice]=useState("0"); const [currency,setCurrency]=useState("EGP");
  const [cover,setCover]=useState(""); const [file,setFile]=useState<File|null>(null); const [qrEnabled,setQrEnabled]=useState(false);
  const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent){
    e.preventDefault();setError("");
    const intent=(e.nativeEvent as SubmitEvent).submitter?.getAttribute("data-intent")||"review";
    if(!file){setError("اختر ملف المنتج أولًا.");return;}
    const validation=validateFile(file);if(validation){setError(validation);return;}
    const numericPrice=Number(price);
    if(!title.trim()||!description.trim()||!Number.isFinite(numericPrice)||numericPrice<0){setError("راجع العنوان والوصف والسعر.");return;}
    if(!category){setError("لا توجد تصنيفات متاحة. أضف تصنيفًا من قاعدة البيانات أولًا.");return;}
    setBusy(true);
    const supabase=createClient();
    try {
      const {data:{user},error:userError}=await supabase.auth.getUser();
      if(userError||!user) throw new Error("يجب تسجيل الدخول بحساب صانع محتوى.");
      const productId=crypto.randomUUID();
      const slug=`${title.trim().toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,"-").replace(/^-|-$/g,"").slice(0,60)||"product"}-${productId.slice(0,8)}`;
      const {error:insertError}=await supabase.from("products").insert({
        id:productId,creator_id:user.id,category_id:category,title:title.trim(),slug,
        description:description.trim(),kind,price:numericPrice,currency,cover_path:cover.trim()||null,qr_enabled:qrEnabled,status:"draft"
      });
      if(insertError) throw insertError;
      const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_").slice(-100)||"product-file";
      const path=`${user.id}/${productId}/${crypto.randomUUID()}-${safeName}`;
      const extension=file.name.split(".").pop()?.toLowerCase();
      const fallbackMime:Record<string,string>={pdf:"application/pdf",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation",zip:"application/zip"};
      const contentType=file.type||fallbackMime[extension||""]||"application/octet-stream";
      const {error:uploadError}=await supabase.storage.from("product-files").upload(path,file,{contentType,upsert:false});
      if(uploadError) throw uploadError;
      const {error:assetError}=await supabase.from("product_assets").insert({
        product_id:productId,storage_path:path,original_name:file.name,mime_type:contentType,size_bytes:file.size,is_preview:false
      });
      if(assetError){await supabase.storage.from("product-files").remove([path]);throw assetError;}
      if(intent==="review"){
        const {error:submitError}=await supabase.rpc("submit_product_for_review",{p_product_id:productId});
        if(submitError) throw submitError;
      }
      router.push("/dashboard/creator");router.refresh();
    } catch(e) {
      setError(e instanceof Error?e.message:"تعذر حفظ المنتج. تحقق من إعدادات Supabase والصلاحيات.");
    } finally {setBusy(false);}
  }
  return <form onSubmit={submit} className="card p-6 md:p-8 space-y-5">
    <div><label className="label">عنوان المنتج</label><input className="input" required maxLength={140} value={title} onChange={e=>setTitle(e.target.value)} placeholder="مثال: دليل التسويق الرقمي"/></div>
    <div><label className="label">الوصف</label><textarea className="input min-h-32" required maxLength={5000} value={description} onChange={e=>setDescription(e.target.value)} placeholder="اشرح محتوى المنتج وما الذي سيحصل عليه المشتري."/></div>
    <div className="grid md:grid-cols-2 gap-4">
      <div><label className="label">التصنيف</label><select className="input" value={category} onChange={e=>setCategory(e.target.value)} required>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div><label className="label">نوع المنتج</label><select className="input" value={kind} onChange={e=>setKind(e.target.value as ProductKind)}>{Object.entries(PRODUCT_KIND_LABELS).filter(([k])=>k!=="course").map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></div>
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      <div><label className="label">السعر</label><input className="input" type="number" min="0" step="0.01" required value={price} onChange={e=>setPrice(e.target.value)}/></div>
      <div><label className="label">العملة</label><select className="input" value={currency} onChange={e=>setCurrency(e.target.value)}><option value="EGP">جنيه مصري (EGP)</option><option value="USD">دولار أمريكي (USD)</option></select></div>
    </div>
    <div><label className="label">رابط صورة الغلاف (اختياري)</label><input className="input" type="url" value={cover} onChange={e=>setCover(e.target.value)} placeholder="https://..."/><p className="text-xs text-muted mt-2">الصورة اختيارية؛ يُحفظ الرابط فقط في هذه المرحلة.</p></div>
    <div className="rounded-2xl border border-line bg-surface p-4"><label className="flex items-center justify-between gap-4 cursor-pointer"><span><span className="block font-bold">إتاحة المنتج عبر QR Code</span><span className="block text-xs text-muted mt-1">عند التفعيل يمكن إتاحة رمز QR للوصول الآمن بعد إتمام الشراء.</span></span><input type="checkbox" checked={qrEnabled} onChange={e=>setQrEnabled(e.target.checked)} className="h-5 w-5 accent-[#172544]" /></label></div>
    <div><label className="label">ملف المنتج</label><input className="input" type="file" required accept=".pdf,.ppt,.pptx,.zip,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/zip" onChange={e=>{const f=e.target.files?.[0]||null;setFile(f);setError(f?validateFile(f):"");}}/><p className="text-xs text-muted mt-2">PDF / PPT / PPTX / ZIP — الحد الأقصى 50 ميجابايت. الملف يُحفظ في مساحة خاصة.</p>{file&&<p className="text-xs mt-2">{file.name} · {(file.size/1024/1024).toFixed(2)} MB</p>}</div>
    {error&&<p role="alert" className="text-sm text-red-600 bg-red-50 p-3 rounded-xl">{error}</p>}
    <div className="flex flex-wrap gap-3"><button disabled={busy} data-intent="review" className="btn btn-primary">{busy?"جارٍ الحفظ...":"حفظ وإرسال للمراجعة"}</button><button disabled={busy} data-intent="draft" className="btn btn-outline">{busy?"جارٍ الحفظ...":"حفظ كمسودة"}</button><button type="button" disabled={busy} onClick={()=>router.push("/dashboard/creator")} className="btn btn-outline">إلغاء</button></div>
  </form>;
}
