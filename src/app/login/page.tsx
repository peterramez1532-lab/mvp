 "use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function submit(e:React.FormEvent){e.preventDefault();setError("");setBusy(true);try{const supabase=createClient();const {error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;router.push("/dashboard");router.refresh();}catch(err){setError(err instanceof Error?err.message:"تعذر تسجيل الدخول.");}finally{setBusy(false);}}
  return <><Navbar/><main className="container py-16 min-h-[70vh]"><form onSubmit={submit} className="card p-8 max-w-md mx-auto"><div className="text-brand text-sm font-bold">مرحبًا بعودتك</div><h1 className="text-3xl font-extrabold mt-2">تسجيل الدخول</h1><p className="text-muted text-sm mt-2 mb-7">ادخل إلى حسابك لمتابعة مكتبتك ومحتواك.</p><label className="label">البريد الإلكتروني</label><input required type="email" className="input mb-5" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/><label className="label">كلمة المرور</label><input required type="password" className="input" value={password} onChange={e=>setPassword(e.target.value)}/>{error&&<p className="text-red-600 text-sm mt-4">{error}</p>}<button disabled={busy} className="btn btn-primary w-full mt-6">{busy?"جارٍ الدخول...":"دخول"}</button><p className="text-sm text-center text-muted mt-5">ليس لديك حساب؟ <Link className="text-brand font-bold" href="/signup">إنشاء حساب</Link></p></form></main></>;
}