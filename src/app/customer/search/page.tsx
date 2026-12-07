"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, MapPin, Star, ShieldCheck, Loader2 } from "lucide-react";
import { supabase } from "@/utils/supabase";

type Service = { id: string; provider_id: string; title: string; description: string | null; price: number; duration: string | null; category: string; };
type Provider = { id: string; full_name: string | null; avatar_url: string | null; bio: string | null; category: string | null; rating: number; review_count: number; coverage_area: string | null; verified: boolean; };
const categories = ["All","Plumbing","Electrical","Cleaning","Handyman","HVAC","Landscaping","Painting","Pest Control"];

function SearchPageContent() {
  const searchParams = useSearchParams();
  const [term,setTerm]=useState(() => searchParams.get("q") ?? "");
  const [category,setCategory]=useState("All");
  const [services,setServices]=useState<Service[]>([]);
  const [providers,setProviders]=useState<Record<string,Provider>>({});
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");


  useEffect(()=>{ let active=true; (async()=>{
    setLoading(true); setError("");
    const {data:serviceRows,error:serviceError}=await supabase.from("provider_services").select("id,provider_id,title,description,price,duration,category").eq("is_active",true).order("created_at",{ascending:false});
    if(serviceError){if(active){setError(serviceError.message);setLoading(false);}return;}
    const ids=[...new Set((serviceRows??[]).map((s:Service)=>s.provider_id))];
    const providerMap:Record<string,Provider>={};
    if(ids.length){
      const {data:rows,error:providerError}=await supabase.from("profiles").select("id,full_name,avatar_url,bio,category,rating,review_count,coverage_area,verified").in("id",ids).eq("is_active",true);
      if(providerError){if(active){setError(providerError.message);setLoading(false);}return;}
      for(const p of (rows??[]) as Provider[]) providerMap[p.id]=p;
    }
    if(active){setServices((serviceRows??[]) as Service[]);setProviders(providerMap);setLoading(false);}
  })(); return()=>{active=false;};},[]);

  const results=useMemo(()=>services.filter(s=>{
    const p=providers[s.provider_id]; if(!p) return false;
    const text=[s.title,s.category,s.description,p.full_name,p.bio,p.coverage_area].filter(Boolean).join(" ").toLowerCase();
    return (category==="All" || s.category.toLowerCase()===category.toLowerCase()) && (!term.trim() || text.includes(term.toLowerCase()));
  }),[services,providers,category,term]);

  return <div className="max-w-6xl mx-auto">
    <div className="mb-7"><p className="text-xs font-bold uppercase tracking-[.18em] text-[#002B95] mb-2">Find a professional</p><h1 className="text-2xl md:text-3xl font-extrabold text-[#0D1B3E]">What do you need help with?</h1><p className="text-sm text-[#565E74] mt-2">Browse real services offered by providers on Instant.</p></div>
    <div className="relative mb-5"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9EA6BE]" size={18}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search plumbing, cleaning, electrician…" className="w-full bg-white border border-[#E2E6F0] rounded-xl pl-11 pr-4 py-3.5 text-sm outline-none focus:border-[#002B95]"/></div>
    <div className="flex gap-2 overflow-x-auto pb-3 mb-5">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold ${category===c?"bg-[#002B95] text-white":"bg-white border border-[#E2E6F0] text-[#565E74]"}`}>{c}</button>)}</div>
    {loading?<div className="py-20 flex justify-center text-[#565E74]"><Loader2 className="animate-spin" size={22}/></div>:error?<div className="p-5 bg-red-50 text-red-700 rounded-xl text-sm">{error}</div>:results.length===0?<div className="bg-white border border-[#E2E6F0] rounded-2xl p-12 text-center"><h2 className="font-bold text-[#0D1B3E]">No services found yet</h2><p className="text-sm text-[#565E74] mt-2">Try another category or check back as providers join Instant.</p></div>:
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{results.map(s=>{const p=providers[s.provider_id];return <article key={s.id} className="bg-white border border-[#E2E6F0] rounded-2xl p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3"><span className="text-[11px] font-bold uppercase tracking-wide text-[#002B95] bg-[#EEF2FF] px-2.5 py-1 rounded-full">{s.category}</span>{p.verified&&<span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700"><ShieldCheck size={13}/>Verified</span>}</div>
      <h2 className="font-bold text-lg text-[#0D1B3E] mt-4">{s.title}</h2><p className="text-sm text-[#565E74] mt-1 line-clamp-2">{s.description||"Professional service available to book."}</p>
      <div className="flex items-center gap-3 mt-4"><div className="w-9 h-9 rounded-full bg-[#EEF2FF] flex items-center justify-center text-[#002B95] font-bold text-xs">{(p.full_name||"P").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase()}</div><div className="min-w-0"><p className="text-sm font-semibold text-[#0D1B3E] truncate">{p.full_name||"Instant provider"}</p><p className="text-xs text-[#565E74] flex items-center gap-1"><MapPin size={11}/>{p.coverage_area||"Location not added"}</p></div></div>
      <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#F0F2F7]"><div><p className="text-xs text-[#9EA6BE]">Starting price</p><p className="font-extrabold text-[#0D1B3E]">₦{Number(s.price).toLocaleString("en-NG")}</p></div><div className="text-xs text-[#565E74] flex items-center gap-1"><Star size={13} className="text-amber-500 fill-amber-500"/>{Number(p.rating||0).toFixed(1)} ({p.review_count||0})</div></div>
      <Link href={`/customer/book/${s.id}`} className="block text-center mt-4 rounded-xl bg-[#002B95] text-white font-bold text-sm py-3 hover:bg-[#001B63]">Book this service</Link>
    </article>})}</div>}
  </div>;
}


export default function SearchPage() {
  return <Suspense fallback={<div className="mx-auto max-w-6xl py-20 text-center text-sm text-[#565E74]">Loading services…</div>}><SearchPageContent /></Suspense>;
}
