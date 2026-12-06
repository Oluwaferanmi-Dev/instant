"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  const portal = ["/customer", "/provider", "/admin", "/login", "/signup", "/forgot-password"].some((path) => pathname === path || pathname.startsWith(path + "/"));
  if (portal) return null;
  return <footer className="border-t border-slate-200 bg-[#F7F9FC]">
    <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr] lg:px-8 lg:py-16">
      <div>
        <Link href="/" className="inline-flex"><Image src="/logo.png" alt="Instant" width={132} height={36} className="h-8 w-auto object-contain"/></Link>
        <p className="mt-4 max-w-sm text-sm leading-6 text-slate-600">A clearer way to find, compare and book independent service professionals for the jobs that keep life moving.</p>
      </div>
      <div><h2 className="text-xs font-bold uppercase tracking-[.14em] text-slate-500">Explore</h2><div className="mt-4 flex flex-col gap-3 text-sm font-medium text-slate-700"><Link href="/customer" className="hover:text-blue-800">Find a professional</Link><Link href="/provider" className="hover:text-blue-800">For service providers</Link><Link href="/#how-it-works" className="hover:text-blue-800">How it works</Link></div></div>
      <div><h2 className="text-xs font-bold uppercase tracking-[.14em] text-slate-500">Account & information</h2><div className="mt-4 flex flex-col gap-3 text-sm font-medium text-slate-700"><Link href="/login" className="hover:text-blue-800">Sign in</Link><Link href="/privacy-policy" className="hover:text-blue-800">Privacy policy</Link><Link href="/terms" className="hover:text-blue-800">Terms of service</Link><a href="mailto:Partus.organization@gmail.com" className="inline-flex items-center gap-1 hover:text-blue-800">Contact <ArrowUpRight size={14}/></a></div></div>
    </div>
    <div className="border-t border-slate-200"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8"><span>© {new Date().getFullYear()} Instant. All rights reserved.</span><span>Built by the Partus team.</span></div></div>
  </footer>;
}
