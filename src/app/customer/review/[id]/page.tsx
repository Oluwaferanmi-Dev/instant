"use client";
import {useEffect} from "react";import {useParams,useRouter} from "next/navigation";
export default function ReviewRedirect(){const {id}=useParams<{id:string}>();const router=useRouter();useEffect(()=>{router.replace("/customer/booking/"+id);},[id,router]);return <div className="p-8 text-center text-sm text-[#565E74]">Opening your booking review…</div>;}