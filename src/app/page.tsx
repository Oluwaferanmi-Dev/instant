"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase } from "@/utils/supabase";
import { ArrowRight, ArrowUpRight, BadgeCheck, CalendarCheck, Check, ChevronRight, Clock3, House, Paintbrush, PlugZap, Search, ShieldCheck, Sparkles, Wrench, Star, Users, WashingMachine } from "lucide-react";

const categories = [
  { name: "Plumbing", detail: "Leaks, fittings & repairs", icon: Wrench },
  { name: "Electrical", detail: "Wiring, lighting & faults", icon: PlugZap },
  { name: "Home cleaning", detail: "A fresh start at home", icon: Sparkles },
  { name: "Painting", detail: "Walls, finishes & refreshes", icon: Paintbrush },
  { name: "Appliance repair", detail: "Keep things working", icon: WashingMachine },
  { name: "Home maintenance", detail: "The jobs on your list", icon: House },
];

type FormState = "idle" | "loading" | "success" | "error";
export default function Home() {
  const [customerEmail, setCustomerEmail] = useState("");
  const [providerEmail, setProviderEmail] = useState("");
  const [customerStatus, setCustomerStatus] = useState<FormState>("idle");
  const [providerStatus, setProviderStatus] = useState<FormState>("idle");
  async function join(e: React.FormEvent, role: "customer" | "provider") {
    e.preventDefault();
    const email = role === "customer" ? customerEmail : providerEmail;
    const setStatus = role === "customer" ? setCustomerStatus : setProviderStatus;
    setStatus("loading");
    const { error } = await supabase.from("waitlist").insert({ email, role });
    if (error && error.code !== "23505") { setStatus("error"); return; }
    setStatus("success");
    if (role === "customer") setCustomerEmail(""); else setProviderEmail("");
  }
  return <main className="overflow-hidden">
    <section className="relative isolate bg-[#F5F7FC]">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-[#E3EBFF] blur-3xl"/>
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.04fr_.96fr] lg:gap-16 lg:px-8 lg:py-24">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-[#173E9B] shadow-sm"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500"/> A better way to get things done</div>
          <h1 className="mt-6 text-[2.65rem] font-extrabold leading-[1.08] tracking-[-.045em] text-[#10213F] sm:text-5xl lg:text-[3.65rem]">Good help is closer than <span className="text-[#2855B5]">you think.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">Find local professionals, compare their services and prices, then book the person who feels right for the job.</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/customer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#173E9B] px-6 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(23,62,155,.18)] transition hover:-translate-y-0.5 hover:bg-[#102F79]">Find a professional <ArrowUpRight size={17}/></Link>
            <Link href="/provider" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-[#10213F] transition hover:border-slate-400 hover:bg-slate-50">I offer services</Link>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500"><span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-700"/> Profiles and reviews in one place</span><span className="inline-flex items-center gap-2"><CalendarCheck size={16} className="text-[#2855B5]"/> Booking requests made simple</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[560px]">
          <div className="absolute -left-5 top-10 hidden h-24 w-24 rounded-3xl border border-blue-100 bg-white/70 lg:block"/>
          <div className="relative rounded-[2rem] border border-slate-200/80 bg-white p-4 shadow-[0_24px_70px_rgba(16,33,63,.12)] sm:p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-xs font-semibold uppercase tracking-[.13em] text-slate-400">Your local shortlist</p><p className="mt-1 text-lg font-bold text-[#10213F]">Find the right person</p></div><div className="rounded-xl bg-[#EEF3FF] p-3 text-[#2855B5]"><Search size={20}/></div></div>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"><Search size={17} className="text-slate-400"/><span className="text-sm text-slate-400">What do you need help with?</span><span className="ml-auto rounded-lg bg-[#173E9B] p-2 text-white"><ArrowRight size={15}/></span></div>
            <div className="mt-5 flex items-center justify-between"><p className="text-sm font-bold text-[#10213F]">Popular services</p><span className="text-xs text-slate-400">Explore categories</span></div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {categories.slice(0,4).map(({name,detail,icon:Icon})=><div key={name} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F4FF] text-[#2855B5]"><Icon size={19}/></span><span className="min-w-0"><span className="block truncate text-xs font-bold text-[#10213F]">{name}</span><span className="mt-1 block truncate text-[10px] text-slate-500">{detail}</span></span></div>)}
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-xl bg-[#F5F8F6] p-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-800"><BadgeCheck size={18}/></span><div className="min-w-0 flex-1"><p className="text-xs font-bold text-[#183B2E]">Make an informed choice</p><p className="mt-0.5 text-[11px] text-slate-500">Compare profiles, service details and customer reviews.</p></div><ChevronRight size={17} className="text-slate-400"/></div>
            <p className="mt-4 text-center text-[10px] text-slate-400">A product preview · No customer ratings or provider profiles are fabricated</p>
          </div>
          <div className="absolute -bottom-5 -right-2 hidden items-center gap-2 rounded-2xl border border-slate-100 bg-white px-4 py-3 shadow-soft sm:flex"><span className="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Check size={17}/></span><span className="text-xs font-semibold text-slate-700">Your choice, your booking</span></div>
        </div>
      </div>
    </section>

    <section id="services" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#2855B5]">Start with a service</p><h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#10213F] sm:text-3xl">What needs doing?</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Explore common home services and find a professional for the work ahead.</p></div><Link href="/customer/search" className="inline-flex items-center gap-2 text-sm font-bold text-[#173E9B] hover:gap-3">Browse services <ArrowRight size={16}/></Link></div>
      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{categories.map(({name,detail,icon:Icon})=><Link href="/customer/search" key={name} className="group flex min-h-[112px] items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-soft"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F0F4FF] text-[#2855B5] transition group-hover:bg-[#E4ECFF]"><Icon size={22} strokeWidth={1.8}/></span><span className="min-w-0 flex-1"><span className="block font-bold text-[#10213F]">{name}</span><span className="mt-1 block text-sm text-slate-500">{detail}</span></span><ArrowUpRight size={17} className="text-slate-300 transition group-hover:text-[#2855B5]"/></Link>)}</div>
    </section>

    <section id="how-it-works" className="bg-[#F6F8FC] py-16 lg:py-20"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#2855B5]">Simple from the start</p><h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#10213F] sm:text-3xl">From search to sorted.</h2><p className="mt-3 text-sm leading-6 text-slate-600">A straightforward way to find help and keep your booking organised.</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[{n:"01",title:"Find your service",body:"Search by the job you need and explore providers offering that service.",icon:Search},{n:"02",title:"Compare your options",body:"Review provider profiles, service details, pricing and customer feedback.",icon:Users},{n:"03",title:"Request a booking",body:"Choose a suitable time, send a request and keep the conversation in one place.",icon:CalendarCheck}].map(({n,title,body,icon:Icon})=><article key={n} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7"><div className="flex items-center justify-between"><span className="text-xs font-bold tracking-widest text-slate-400">{n}</span><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#2855B5]"><Icon size={20}/></span></div><h3 className="mt-6 text-lg font-bold text-[#10213F]">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{body}</p></article>)}</div></div></section>

    <section id="about-us" className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-20"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-[#2855B5]">About Instant</p><h2 className="mt-3 max-w-lg text-2xl font-extrabold leading-tight tracking-tight text-[#10213F] sm:text-3xl">Less time searching. More confidence choosing.</h2></div><div className="space-y-4 text-sm leading-7 text-slate-600"><p>Finding someone dependable for a repair or home service can take more effort than the job itself. Instant brings service discovery, provider information, booking requests and conversations into one place.</p><p>We are building a practical marketplace for customers and independent professionals—one that makes the details easier to understand before work begins.</p></div></section>

    <section className="bg-[#10213F] py-14 text-white lg:py-16"><div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8"><div><p className="text-xs font-bold uppercase tracking-[.16em] text-blue-200">For customers</p><h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Get the right help for the job.</h2><p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Start exploring services and compare your options.</p><Link href="/customer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#10213F] transition hover:bg-blue-50">Explore services <ArrowUpRight size={16}/></Link></div><div className="border-t border-white/15 pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0"><p className="text-xs font-bold uppercase tracking-[.16em] text-emerald-200">For professionals</p><h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Put your services in front of customers.</h2><p className="mt-3 max-w-md text-sm leading-6 text-slate-300">Create a provider profile, publish your services and manage incoming requests.</p><Link href="/provider" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">Open provider hub <ArrowUpRight size={16}/></Link></div></div></section>

    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
      <div className="rounded-2xl border border-slate-200 p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#2855B5]">Customer updates</p><h2 className="mt-3 text-xl font-extrabold text-[#10213F]">Be first to hear what’s next.</h2><p className="mt-2 text-sm leading-6 text-slate-600">Leave your email and we’ll share product updates and access news.</p><form onSubmit={(e)=>join(e,"customer")} className="mt-5 flex flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="customer-email">Email address</label><input id="customer-email" type="email" required value={customerEmail} onChange={e=>setCustomerEmail(e.target.value)} placeholder="you@example.com" disabled={customerStatus==="loading"||customerStatus==="success"} className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"/><button disabled={customerStatus==="loading"||customerStatus==="success"} className="min-h-12 rounded-xl bg-[#173E9B] px-5 text-sm font-bold text-white transition hover:bg-[#102F79] disabled:opacity-60">{customerStatus==="loading"?"Joining…":customerStatus==="success"?"You’re on the list":"Join updates"}</button></form>{customerStatus==="error"&&<p role="alert" className="mt-3 text-xs text-red-600">We couldn’t save that email. Please try again.</p>}</div>
      <div className="rounded-2xl border border-slate-200 p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-[.15em] text-emerald-700">Service professionals</p><h2 className="mt-3 text-xl font-extrabold text-[#10213F]">Grow your service business.</h2><p className="mt-2 text-sm leading-6 text-slate-600">Get product updates for providers and learn when new opportunities open.</p><form onSubmit={(e)=>join(e,"provider")} className="mt-5 flex flex-col gap-3 sm:flex-row"><label className="sr-only" htmlFor="provider-email">Email address</label><input id="provider-email" type="email" required value={providerEmail} onChange={e=>setProviderEmail(e.target.value)} placeholder="you@example.com" disabled={providerStatus==="loading"||providerStatus==="success"} className="min-h-12 min-w-0 flex-1 rounded-xl border border-slate-300 px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100 disabled:bg-slate-50"/><button disabled={providerStatus==="loading"||providerStatus==="success"} className="min-h-12 rounded-xl bg-[#176B4C] px-5 text-sm font-bold text-white transition hover:bg-[#11543B] disabled:opacity-60">{providerStatus==="loading"?"Submitting…":providerStatus==="success"?"Application received":"Join as a provider"}</button></form>{providerStatus==="error"&&<p role="alert" className="mt-3 text-xs text-red-600">We couldn’t save that email. Please try again.</p>}</div>
    </section>
  </main>;
}
