"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";

export default function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const portal = ["/customer", "/provider", "/admin", "/login", "/signup", "/forgot-password"].some((path) => pathname === path || pathname.startsWith(path + "/"));
  if (portal) return null;

  const links = [{ href: "/#how-it-works", label: "How it works" }, { href: "/#services", label: "Services" }, { href: "/#about-us", label: "About Instant" }];
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Instant home" className="shrink-0">
          <Image src="/logo.png" alt="Instant" width={144} height={38} priority className="h-8 w-auto object-contain" />
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {links.map((link) => <Link key={link.href} href={link.href} className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-800">{link.label}</Link>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Sign in</Link>
          <Link href="/customer" className="inline-flex items-center gap-2 rounded-xl bg-[#173E9B] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102F79] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Find a professional <ArrowUpRight size={16}/></Link>
        </div>
        <button type="button" aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-slate-700 transition hover:bg-slate-100 md:hidden">
          {open ? <X size={22}/> : <Menu size={22}/>}
        </button>
      </div>
      {open && <nav aria-label="Mobile navigation" className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">{link.label}</Link>)}
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
            <Link href="/login" onClick={() => setOpen(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700">Sign in</Link>
            <Link href="/customer" onClick={() => setOpen(false)} className="rounded-xl bg-[#173E9B] px-4 py-3 text-center text-sm font-semibold text-white">Get started</Link>
          </div>
        </div>
      </nav>}
    </header>
  );
}
