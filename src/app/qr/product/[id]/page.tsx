import Link from "next/link";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { createClient } from "@/lib/supabase/server";
import { PRODUCT_KIND_LABELS, type ProductKind } from "@/lib/types";
import { FileText, UserRound, Tag } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function ProductQrLanding({ params }: { params: Promise<{ id: string }> }) {
 const { id } = await params; const supabase = await createClient();
 const { data: product } = await supabase.from("products").select("id,title,description,kind,price,currency,creator_id,category_id,status,qr_enabled").eq("id", id).eq("status", "published").eq("qr_enabled", true).maybeSingle();
 if (!product) notFound();
 const [{ data: profile }, { data: category }] = await Promise.all([
  supabase.from("profiles").select("full_name").eq("id", product.creator_id).maybeSingle(),
  product.category_id ? supabase.from("categories").select("name").eq("id", product.category_id).maybeSingle() : Promise.resolve({ data: null })
 ]);
 return <><Navbar/><main className="container py-12 min-h-[65vh] max-w-3xl"><div className="card p-7 md:p-10 text-center"><div className="w-16 h-16 rounded-2xl bg-surface text-brand grid place-items-center mx-auto"><FileText size={32}/></div><div className="text-xs font-bold text-brand mt-5">K SPACE · منتج منشور</div><h1 className="text-3xl font-extrabold mt-2">{product.title}</h1><p className="text-muted leading-8 mt-4 whitespace-pre-wrap">{product.description}</p><div className="grid sm:grid-cols-2 gap-3 mt-7 text-sm"><div className="rounded-xl bg-surface p-4 flex items-center justify-center gap-2"><UserRound size={18}/><span>Creator: <b>{profile?.full_name || "صانع محتوى"}</b></span></div><div className="rounded-xl bg-surface p-4 flex items-center justify-center gap-2"><Tag size={18}/><span>{category?.name || PRODUCT_KIND_LABELS[product.kind as ProductKind]}</span></div></div><div className="text-2xl font-extrabold mt-7">{product.price} {product.currency}</div><Link href={`/product/${product.id}`} className="btn btn-primary inline-flex mt-6">عرض تفاصيل المنتج</Link></div></main><Footer/></>;
}
