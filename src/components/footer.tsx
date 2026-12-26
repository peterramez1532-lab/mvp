import Link from "next/link";
export function Footer() {
  return <footer className="mt-24 bg-[#182230] text-white">
    <div className="container py-12 grid md:grid-cols-3 gap-8">
      <div><div className="text-2xl font-extrabold">K SPACE</div><p className="text-white/65 mt-3 leading-8 text-sm max-w-sm">مساحة مستقلة لاكتشاف وبيع المحتوى التعليمي والموارد الرقمية.</p></div>
      <div><div className="font-bold mb-3">استكشف</div><div className="grid gap-2 text-sm text-white/65"><Link href="/explore">كل المحتوى</Link><Link href="/creator">ابدأ البيع</Link></div></div>
      <div><div className="font-bold mb-3">ملاحظة</div><p className="text-sm text-white/65 leading-7">هذه نسخة MVP أولية. عمليات الدفع وتسوية مستحقات البائعين غير مفعّلة قبل اعتماد المتطلبات القانونية ومزود الدفع.</p></div>
    </div>
    <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">© {new Date().getFullYear()} K SPACE All rights reserved.</div>
  </footer>;
}