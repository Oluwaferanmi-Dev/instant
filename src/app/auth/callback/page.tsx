"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/utils/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  useEffect(() => {
    let alive = true;
    const finish = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!alive) return;
      if (!user) { router.replace("/login?error=oauth"); return; }
      const { data: profile, error } = await supabase.from("profiles").select("role,is_active").eq("id", user.id).maybeSingle();
      if (!alive) return;
      if (error || !profile || !profile.is_active) { router.replace("/login?error=profile"); return; }
      router.replace(profile.role === "admin" ? "/admin" : profile.role === "provider" ? "/provider" : "/customer");
    };
    void finish();
    return () => { alive = false; };
  }, [router]);
  return <div className="min-h-screen flex items-center justify-center text-sm text-[#565E74]">Completing sign in…</div>;
}
