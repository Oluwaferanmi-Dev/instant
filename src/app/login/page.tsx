"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowLeft, AlertCircle } from "lucide-react";
import { supabase } from "@/utils/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please enter your email and password."); return; }
    setLoading(true);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from("profiles").select("role,is_active").eq("id", data.user.id).maybeSingle();
      if (profileError || !profile || !profile.is_active) {
        await supabase.auth.signOut();
        setError("Your account profile is not ready. Please contact support.");
        setLoading(false);
        return;
      }
      router.replace(profile.role === "admin" ? "/admin" : profile.role === "provider" ? "/provider" : "/customer");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh bg-[#F5F7FB] flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#565E74] hover:text-[#0D1B3E] transition-colors mb-6">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <Image src="/logo.png" alt="Instant" width={120} height={32} className="h-9 w-auto object-contain object-left mb-6" />
          <h1 className="text-2xl font-extrabold text-[#0D1B3E] mb-1">Welcome back</h1>
          <p className="text-[#565E74] text-sm">Sign in to your account to continue</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-soft sm:p-8">
          {error && (
            <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-[10px] px-4 py-3 mb-5">
              <AlertCircle size={16} className="text-red-500 shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-semibold text-[#0D1B3E] mb-1.5">Email address</label>
              <input
                id="login-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#E2E6F0] rounded-xl px-3.5 py-3 text-sm text-[#0D1B3E] placeholder-[#9EA6BE] focus:outline-none focus:border-[#2855B5] focus:ring-2 focus:ring-[#2855B5]/10 transition-all"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-sm font-semibold text-[#0D1B3E]">Password</label>
                <Link href="/forgot-password" className="text-xs text-[#173E9B] hover:text-[#102F79] font-medium">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  autoComplete="current-password"
                  required
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full border border-[#E2E6F0] rounded-xl px-3.5 py-3 pr-10 text-sm text-[#0D1B3E] placeholder-[#9EA6BE] focus:outline-none focus:border-[#2855B5] focus:ring-2 focus:ring-[#2855B5]/10 transition-all"
                />
                <button type="button" aria-label={showPw ? "Hide password" : "Show password"} aria-pressed={showPw} onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#334155]">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#173E9B] hover:bg-[#102F79] disabled:opacity-60 text-white font-bold py-3 rounded-[10px] text-sm transition-colors mt-2 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : "Sign in"}
            </button>
          </form>


        </div>

        <p className="text-center text-sm text-[#565E74] mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-[#002B95] font-semibold hover:text-[#001B63]">
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}
