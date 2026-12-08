"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";
import { supabase } from "@/utils/supabase";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    if (resetError) setError(resetError.message);
    else setSent(true);
    setLoading(false);
  };

  return (
    <main className="min-h-dvh bg-[#F8F9FC] flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8" aria-labelledby="reset-heading">
        <Link href="/login" className="inline-flex items-center gap-1 text-sm font-semibold text-[#002B95]">
          <ArrowLeft size={14} /> Back to sign in
        </Link>
        <Mail size={28} aria-hidden="true" className="mt-6 text-[#002B95]" />
        <h1 id="reset-heading" className="mt-3 text-2xl font-extrabold text-[#0D1B3E]">Reset your password</h1>
        <p className="mt-2 text-sm text-[#565E74]">We’ll email you a secure link to choose a new password.</p>
        {sent ? (
          <p role="status" className="mt-5 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">
            If an account exists for that email, a password reset link has been sent.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-4">
            {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <div>
              <label htmlFor="reset-email" className="mb-1.5 block text-sm font-semibold text-[#0D1B3E]">Email address</label>
              <input
                id="reset-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#002B95] py-3 text-sm font-bold text-white transition hover:bg-[#001F70] disabled:opacity-60">
              {loading ? "Sending…" : "Send reset link"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
