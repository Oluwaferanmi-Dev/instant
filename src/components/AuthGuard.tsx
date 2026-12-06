"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase";

type Role = "customer" | "provider" | "admin";
const homeFor = (role: string) => role === "admin" ? "/admin" : role === "provider" ? "/provider" : "/customer";

export default function AuthGuard({ role, children }: { role: Role; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    const verify = async () => {
      const { data: { user }, error } = await supabase.auth.getUser();
      if (!alive) return;
      if (error || !user) {
        router.replace("/login?next=" + encodeURIComponent(pathname));
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
      if (!alive) return;
      if (profileError || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        router.replace("/login?reason=profile");
        return;
      }
      if (profile.role !== role) {
        router.replace(homeFor(profile.role));
        return;
      }
      setReady(true);
    };
    void verify();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && alive) router.replace("/login");
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [pathname, role, router]);

  if (!ready) return <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC] text-sm text-[#565E74]">Checking your account…</div>;
  return <>{children}</>;
}
