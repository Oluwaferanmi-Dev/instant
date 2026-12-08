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

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E2E6F0]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-[#64748B] font-medium">or continue with</span>
            </div>
          </div>

          <button
            onClick={async () => { setError(""); const { error: oauthError } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: window.location.origin + "/auth/callback" } }); if (oauthError) setError(oauthError.message); }}
            className="w-full border border-[#E2E6F0] rounded-[10px] py-2.5 text-sm font-semibold text-[#0D1B3E] hover:bg-[#F5F7FB] transition-colors flex items-center justify-center gap-3"
          >
            <svg width="18" height="18" viewBox="0 0 18 18"><path d="M17.64 9.2a10.34 10.34 0 0 0-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92a8.78 8.78 0 0 0 2.68-6.62Z" fill="#4285F4"/><path d="M9 18a8.6 8.6 0 0 0 5.96-2.18l-2.92-2.26a5.43 5.43 0 0 1-8.09-2.85H.98v2.34A9 9 0 0 0 9 18Z" fill="#34A853"/><path d="M3.95 10.71a5.41 5.41 0 0 1 0-3.42V4.95H.98a9 9 0 0 0 0 8.1l2.97-2.34Z" fill="#FBBC05"/><path d="M9 3.58a4.86 4.86 0 0 1 3.44 1.35L14.5 2.87A8.64 8.64 0 0 0 9 0a9 9 0 0 0-8.02 4.95l2.97 2.34A5.36 5.36 0 0 1 9 3.58Z" fill="#EA4335"/></svg>
            Continue with Google
          </button>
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
