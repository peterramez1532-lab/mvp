
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function CreatorActivate() {
  const [busy,setBusy]=useState(false), [error,setError]=useState("");
  const router=useRouter();
  async function activate(){
    setBusy(true);setError("");
    try {
      const {error}=await createClient().rpc("enable_creator");
      if(error) throw error;
      router.refresh();
    } catch(e) { setError(e instanceof Error?e.message:"تعذر تفعيل وضع صانع المحتوى."); }
    finally {setBusy(false);}
  }
  return <div className="card p-7 max-w-2xl">
    <h2 className="font-extrabold text-xl">ابدأ رحلتك كصانع محتوى</h2>
    <p className="text-sm text-muted leading-7 mt-2">سيظل دور المشتري مفعّلًا، وستتم إضافة صلاحية صانع المحتوى إلى حسابك. لا يمكن تفعيل صلاحيات الإدارة من هذه الصفحة.</p>
    {error&&<p role="alert" className="text-sm text-red-600 mt-3">{error}</p>}
    <button onClick={activate} disabled={busy} className="btn btn-primary mt-5">{busy?"جارٍ التفعيل...":"تفعيل حساب Creator"}</button>
  </div>;
}
