"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpenText,
  HeartHandshake,
  House,
  NotebookPen,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import { InstallPWAButton } from "@/components/install-pwa-button";

const isLocalOnly = process.env.NEXT_PUBLIC_LOCAL_ONLY === "true";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: House },
  { href: "/kamus-chat", label: "Kamus Chat", icon: BookOpenText },
  { href: "/jurnal", label: "Jurnal Pemicu", icon: NotebookPen },
  { href: "/panduan-npd", label: "Panduan NPD", icon: HeartHandshake },
];

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname() ?? "";

  return (
    <>
      {navigation.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
              mobile
                ? `min-w-0 flex-1 flex-col gap-1 px-1 py-2 text-[11px] ${active ? "text-[#2b5876]" : "text-slate-500"}`
                : `${active ? "bg-[#e6f0ed] text-[#245848]" : "text-slate-600 hover:bg-white hover:text-slate-900"}`
            }`}
          >
            <Icon size={mobile ? 20 : 19} strokeWidth={active ? 2.2 : 1.8} />
            <span className={mobile ? "truncate" : undefined}>{label}</span>
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[272px] flex-col border-r border-slate-200/80 bg-[#fbfcfa] px-5 py-7 lg:flex">
        <Link href="/dashboard" className="mb-10 flex items-center gap-3 px-2">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-[#2b5876] text-white">
            <ShieldCheck size={23} />
          </span>
          <span>
            <span className="block text-sm font-bold tracking-tight text-slate-900">
              Ruang Aman
            </span>
            <span className="block text-xs text-slate-500">Suami yang hadir</span>
          </span>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Ruang pendampingan
        </p>
        <nav aria-label="Navigasi utama" className="space-y-1">
          <NavigationLinks />
        </nav>

        <div className="mb-4">
          <InstallPWAButton />
        </div>
        <div className="mt-auto rounded-2xl bg-[#edf4f0] p-4">
          <Sparkles size={18} className="mb-3 text-[#2b7661]" />
          <p className="text-sm font-semibold text-slate-800">
            Hadir, bukan sempurna.
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Dengarkan dengan empati dan tetap jaga batasan yang sehat.
          </p>
        </div>
      </aside>

      <div className="lg:pl-[272px]">
        <header className="flex h-[68px] items-center justify-between border-b border-slate-200/80 bg-[#fbfcfa] px-5 lg:hidden">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#2b5876] text-white">
              <ShieldCheck size={19} />
            </span>
            <span className="text-sm font-bold text-slate-900">Ruang Aman</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-slate-500 sm:inline">
              Suami yang hadir
            </span>
            <InstallPWAButton compact />
          </div>
        </header>

        <main className="mx-auto min-h-screen max-w-6xl px-5 pb-28 pt-7 sm:px-8 lg:px-10 lg:pb-12 lg:pt-10">
          {isLocalOnly && (
            <p className="mb-5 rounded-xl border border-[#d9e8e2] bg-[#edf4f0] px-4 py-3 text-xs leading-5 text-[#335d50]">
              Data jurnal, kebiasaan, dan template tersimpan hanya di browser
              ini; tidak disinkronkan ke perangkat lain. Ekspor jurnal secara
              berkala sebagai cadangan.
            </p>
          )}
          {children}
          <footer className="mt-14 border-t border-slate-200 pt-5 text-xs leading-5 text-slate-500">
            Ruang Aman adalah alat bantu refleksi, bukan pengganti bantuan
            profesional atau layanan darurat.
          </footer>
        </main>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-[#fbfcfa]/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-1 backdrop-blur lg:hidden"
      >
        <NavigationLinks mobile />
      </nav>
    </div>
  );
}
