import Link from "next/link";
import { Search, UserRound } from "lucide-react";
import Image from "next/image";

export function Navbar() {
  return <header className="border-b border-line bg-white/90 backdrop-blur sticky top-0 z-30">
    <div className="container h-[76px] flex items-center justify-between gap-5">
      <Link href="/" className="flex items-center gap-2 font-extrabold text-2xl tracking-tight">
        <Image src="/k-space-logo.jpg" alt="K SPACE" width={44} height={44} className="rounded-lg object-cover" priority/>
        <span className="tracking-[.12em]">K SPACE</span>
      </Link>
      <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-muted">
        <Link href="/explore" className="hover:text-brand">اكتشف المحتوى</Link>
        <a href="#categories" className="hover:text-brand">التصنيفات</a>
        <Link href="/creator" className="hover:text-brand">للصنّاع</Link>
      </nav>
      <div className="flex items-center gap-2">
        <Link href="/explore" aria-label="بحث" className="w-10 h-10 grid place-items-center rounded-xl hover:bg-surface"><Search size={19}/></Link>
        <Link href="/login" className="btn btn-outline text-sm"><UserRound size={17}/> دخول</Link>
        <Link href="/signup" className="btn btn-primary text-sm hidden sm:inline-flex">ابدأ الآن</Link>
      </div>
    </div>
  </header>;
}