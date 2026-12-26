
"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";
export function SubmitProductButton({id}:{id:string}){
 const [busy,setBusy]=useState(false),[error,setError]=useState("");const router=useRouter();
 async function submit(){setBusy(true);setError("");const {error}=await createClient().rpc("submit_product_for_review",{p_product_id:id});if(error)setError(error.message);else router.refresh();setBusy(false);}
 return <div><button onClick={submit} disabled={busy} className="btn btn-primary text-sm">{busy?"جارٍ الإرسال...":"إرسال للمراجعة"}</button>{error&&<p className="text-xs text-red-600 mt-1">{error}</p>}</div>;
}
