
"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export function AdminReviewActions({id,filePath}:{id:string;filePath?:string}){
 const [reason,setReason]=useState(""),[error,setError]=useState(""),[busy,setBusy]=useState(false),[fileUrl,setFileUrl]=useState("");const router=useRouter();
 async function inspectFile(){
  if(!filePath)return;setBusy(true);setError("");
  const {data,error}=await createClient().storage.from("product-files").createSignedUrl(filePath,300);
  if(error)setError(error.message);else setFileUrl(data.signedUrl);setBusy(false);
 }
 async function decide(decision:"approved"|"rejected"){
  if(decision==="rejected"&&!reason.trim()){setError("اكتب سبب الرفض أولًا.");return;}
  setBusy(true);setError("");
  const {error}=await createClient().rpc("review_product",{p_product_id:id,p_decision:decision,p_rejection_reason:decision==="rejected"?reason:null});
  if(error)setError(error.message);else router.refresh();setBusy(false);
 }
 return <div className="mt-4 border-t border-line pt-4">
  {filePath&&<div className="mb-4"><button type="button" disabled={busy} onClick={inspectFile} className="btn btn-outline text-sm">معاينة الملف الخاص</button>{fileUrl&&<a className="text-brand text-sm font-bold mr-3" href={fileUrl} target="_blank" rel="noreferrer">فتح الملف (ينتهي خلال 5 دقائق)</a>}</div>}
  <label className="label">سبب الرفض (مطلوب عند الرفض)</label><input className="input" value={reason} onChange={e=>setReason(e.target.value)} placeholder="اكتب ملاحظات المراجعة..."/><div className="flex flex-wrap gap-2 mt-3"><button disabled={busy} onClick={()=>decide("approved")} className="btn btn-primary text-sm">اعتماد ونشر</button><button disabled={busy} onClick={()=>decide("rejected")} className="btn btn-outline text-sm text-red-600">رفض المنتج</button></div>{error&&<p role="alert" className="text-sm text-red-600 mt-2">{error}</p>}
 </div>;
}
