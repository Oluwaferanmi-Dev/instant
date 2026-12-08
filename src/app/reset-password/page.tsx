"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { supabase } from "@/utils/supabase";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else router.replace("/login?reset=success");
    setLoading(false);
  };

  return (
    <main className="min-h-dvh bg-[#F8F9FC] flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-soft sm:p-8" aria-labelledby="new-password-heading">
        <LockKeyhole size={28} aria-hidden="true" className="text-[#002B95]" />
        <h1 id="new-password-heading" className="mt-4 text-2xl font-extrabold text-[#0D1B3E]">Choose a new password</h1>
        <p className="mt-2 text-sm text-[#565E74]">Set a strong password for your Instant account.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <div>
            <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-[#0D1B3E]">New password</label>
            <input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters" className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-[#0D1B3E]">Confirm new password</label>
            <input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={event => setConfirm(event.target.value)} placeholder="Re-enter your password" className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#002B95] py-3 text-sm font-bold text-white transition hover:bg-[#001F70] disabled:opacity-60">
            {loading ? "Updating…" : "Update password"}
          </button>
        </form>
        <Link href="/login" className="mt-5 block text-center text-sm font-semibold text-[#002B95]">Back to sign in</Link>
      </section>
    </main>
  );
}
