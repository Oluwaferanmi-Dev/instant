"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, BriefcaseBusiness, MapPin, Pencil, Star, Wrench, Loader2 } from "lucide-react";
import { supabase } from "@/utils/supabase";

type ProviderProfile = {
  full_name: string | null;
  bio: string | null;
  category: string | null;
  hourly_rate: number | null;
  coverage_area: string | null;
  verified: boolean;
  rating: number | null;
  review_count: number | null;
  avatar_url: string | null;
};

type Service = {
  id: string;
  title: string;
  category: string;
  price: number;
  duration: string | null;
  description: string | null;
  is_active: boolean;
};

export default function ProviderProfilePage() {
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) {
          setError("Please sign in again to view your profile.");
          setLoading(false);
        }
        return;
      }

      const [profileResult, serviceResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name,bio,category,hourly_rate,coverage_area,verified,rating,review_count,avatar_url")
          .eq("id", user.id)
          .maybeSingle(),
        supabase
          .from("provider_services")
          .select("id,title,category,price,duration,description,is_active")
          .eq("provider_id", user.id)
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);

      if (!active) return;
      if (profileResult.error) setError(profileResult.error.message);
      else setProfile(profileResult.data as ProviderProfile | null);
      if (serviceResult.error) setError((current) => current || serviceResult.error.message);
      else setServices((serviceResult.data ?? []) as Service[]);
      setLoading(false);
    })();

    return () => { active = false; };
  }, []);

  if (loading) {
    return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#004117]" /></div>;
  }

  if (error && !profile) {
    return <div className="mx-auto max-w-3xl rounded-2xl border border-red-100 bg-red-50 p-5 text-sm text-red-700">{error}</div>;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Your public presence</p>
          <h1 className="mt-2 text-2xl font-extrabold text-[#0D1B3E] sm:text-3xl">My profile</h1>
          <p className="mt-1 text-sm text-[#565E74]">Preview the business details customers see when they discover you.</p>
        </div>
        <Link href="/provider/settings" className="inline-flex items-center gap-2 rounded-xl bg-[#002B95] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#001f70]">
          <Pencil size={15} /> Edit profile
        </Link>
      </div>

      {error && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</p>}

      <section className="overflow-hidden rounded-2xl border border-[#E2E6F0] bg-white">
        <div className="h-28 bg-gradient-to-r from-[#0D1B3E] via-[#123B30] to-[#0B6B3A] sm:h-36" />
        <div className="px-5 pb-6 sm:px-7">
          <div className="-mt-10 flex flex-wrap items-end justify-between gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#E9F4EC] text-2xl font-extrabold text-[#004117] shadow-sm">
              {profile?.avatar_url ? (
                <Image src={profile.avatar_url} alt="" width={80} height={80} className="h-full w-full object-cover" unoptimized />
              ) : (
                (profile?.full_name?.trim().charAt(0) || "P").toUpperCase()
              )}
            </div>
            {profile?.verified ? (
              <span className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800"><BadgeCheck size={15} /> Verified provider</span>
            ) : (
              <span className="mb-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800">Verification pending</span>
            )}
          </div>

          <h2 className="mt-4 text-xl font-extrabold text-[#0D1B3E]">{profile?.full_name || "Your business name"}</h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm text-[#565E74]">
            {profile?.category && <span className="inline-flex items-center gap-1.5"><BriefcaseBusiness size={15} />{profile.category}</span>}
            {profile?.coverage_area && <span className="inline-flex items-center gap-1.5"><MapPin size={15} />{profile.coverage_area}</span>}
            {typeof profile?.rating === "number" && <span className="inline-flex items-center gap-1.5"><Star size={15} className="fill-amber-400 text-amber-500" />{profile.rating.toFixed(1)} ({profile.review_count ?? 0} reviews)</span>}
          </div>
          {profile?.bio ? (
            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#46516A]">{profile.bio}</p>
          ) : (
            <p className="mt-5 rounded-xl bg-[#F8F9FC] p-4 text-sm text-[#69738A]">Add a short introduction so customers know what you do and how you work.</p>
          )}
          {profile?.hourly_rate !== null && profile?.hourly_rate !== undefined && (
            <p className="mt-4 text-sm font-bold text-[#0D1B3E]">Starting from ₦{Number(profile.hourly_rate).toLocaleString("en-NG")}</p>
          )}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0D1B3E]">Published services</h2>
            <p className="mt-1 text-sm text-[#565E74]">Services currently visible to customers.</p>
          </div>
          <Link href="/provider/services" className="text-sm font-bold text-[#004117]">Manage services</Link>
        </div>
        {services.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C9D2E2] bg-white p-8 text-center">
            <Wrench className="mx-auto text-[#8290A8]" size={24} />
            <p className="mt-3 font-bold text-[#0D1B3E]">No services published yet</p>
            <p className="mt-1 text-sm text-[#69738A]">Add a service to help customers find and book you.</p>
            <Link href="/provider/services" className="mt-4 inline-flex rounded-xl bg-[#002B95] px-4 py-2.5 text-sm font-bold text-white">Add a service</Link>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {services.map((service) => (
              <article key={service.id} className="rounded-2xl border border-[#E2E6F0] bg-white p-5">
                <p className="text-xs font-semibold text-emerald-700">{service.category}</p>
                <h3 className="mt-1 font-bold text-[#0D1B3E]">{service.title}</h3>
                {service.description && <p className="mt-2 text-sm leading-6 text-[#69738A]">{service.description}</p>}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="font-extrabold text-[#0D1B3E]">₦{Number(service.price).toLocaleString("en-NG")}</span>
                  {service.duration && <span className="text-xs text-[#69738A]">{service.duration}</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
