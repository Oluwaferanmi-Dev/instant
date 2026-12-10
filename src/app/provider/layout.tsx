"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import { supabase } from "@/utils/supabase";
import {
  LayoutDashboard, Inbox, Wrench, MessageSquare,
  DollarSign, Settings, Bell, Menu, X, LogOut, UserRound
} from "lucide-react";

const navItems = [
  { href: "/provider", label: "Dashboard", icon: LayoutDashboard },
  { href: "/provider/profile", label: "My profile", icon: UserRound },
  { href: "/provider/requests", label: "Requests", icon: Inbox },
  { href: "/provider/services", label: "Services", icon: Wrench },
  { href: "/provider/messages", label: "Messages", icon: MessageSquare },
  { href: "/provider/notifications", label: "Notifications", icon: Bell },
  { href: "/provider/earnings", label: "Earnings", icon: DollarSign },
  { href: "/provider/settings", label: "Settings", icon: Settings },
];

export default function ProviderLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  return (
    <AuthGuard role="provider">
    <div className="flex h-dvh min-h-dvh bg-[#F5F7FB] overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0D1B3E] shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/">
            <Image src="/logo.png" alt="Instant" width={100} height={28} className="h-7 w-auto object-contain brightness-0 invert" />
          </Link>
        </div>
        <div className="px-4 py-3 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#004117] to-[#16A34A] flex items-center justify-center text-white text-xs font-bold">
              SP
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Provider account</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                <span className="text-xs text-green-400 font-medium">Profile settings</span>
              </div>
            </div>
          </div>
        </div>
        <nav aria-label="Provider primary navigation" className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== "/provider" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all ${
                  isActive
                    ? "bg-white/10 text-white"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button
            onClick={async () => { await supabase.auth.signOut(); router.replace("/login"); }}
            className="flex items-center gap-3 px-3 py-2 rounded-[10px] text-sm text-white/50 hover:text-white/80 w-full transition-colors"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative flex flex-col w-72 bg-[#0D1B3E] shadow-2xl">
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <Link href="/" onClick={() => setSidebarOpen(false)}>
                <Image src="/logo.png" alt="Instant" width={100} height={28} className="h-7 w-auto object-contain brightness-0 invert" />
              </Link>
              <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="p-1 rounded-lg text-white/70">
                <X size={20} />
              </button>
            </div>
            <nav aria-label="Provider menu navigation" className="flex-1 p-4 space-y-1">
              {navItems.map(({ href, label, icon: Icon }) => {
                const isActive = pathname === href || (href !== "/provider" && pathname.startsWith(href));
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all ${
                      isActive ? "bg-white/10 text-white" : "text-white/60 hover:text-white"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={async () => { await supabase.auth.signOut(); router.replace("/login"); router.refresh(); }}
                className="flex items-center gap-3 px-3 py-3 rounded-[10px] text-sm text-white/80 hover:bg-white/10 w-full transition-colors"
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0D1B3E]">
          <button type="button" aria-label="Open provider navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg text-white/70">
            <Menu size={20} />
          </button>
          <Link href="/provider">
            <Image src="/logo.png" alt="Instant" width={80} height={24} className="h-6 w-auto object-contain brightness-0 invert" />
          </Link>
          <div className="w-8" />
        </header>

        {/* Role switcher banner */}
        <div role="region" aria-label="Provider workspace" className="bg-white text-slate-600 border-b border-slate-200 text-xs py-2 px-4 flex items-center justify-between shrink-0">
          <span className="font-medium">Provider View</span>
          </div>

        <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 pb-6 sm:p-5 md:p-8 lg:p-9">
          {children}
        </main>

        {/* Mobile bottom nav */}
        <nav aria-label="Provider bottom navigation" className="lg:hidden flex min-h-[64px] pb-[env(safe-area-inset-bottom)] bg-[#10213F] border-t border-white/10 shrink-0">
          {navItems.slice(0, 5).map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || (href !== "/provider" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex-1 flex flex-col items-center py-2 text-[10px] font-medium transition-colors ${
                  isActive ? "text-white" : "text-white/70"
                }`}
              >
                <Icon size={20} />
                <span className="mt-0.5">{label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
    </AuthGuard>
  );
}
