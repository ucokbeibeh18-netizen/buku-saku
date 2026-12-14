"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="mx-auto max-w-xl rounded-2xl bg-white p-6 text-center shadow-sm">
      <h1 className="text-xl font-semibold text-slate-900">Ruang Aman Suami</h1>
      <p className="mt-2 text-sm text-slate-600">
        Membuka dashboard...
      </p>
      <Link
        href="/dashboard"
        className="mt-4 inline-flex rounded-xl bg-[#2b5876] px-4 py-2.5 text-sm font-semibold text-white"
      >
        Buka dashboard
      </Link>
    </div>
  );
}
