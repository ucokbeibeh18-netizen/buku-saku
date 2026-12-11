import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  MessageCircleHeart,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { BoundaryScripts } from "@/components/boundary-scripts";
import { BreathingGuide } from "@/components/breathing-guide";
import { HabitTracker } from "@/components/habit-tracker";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

const protocolSteps = [
  {
    number: "1",
    title: "Turunkan volume dan nada suara",
    detail: "Bicara pelan, singkat, dan tidak mendesak.",
  },
  {
    number: "2",
    title: "Tawarkan kehadiran",
    detail: "Tanyakan dulu sebelum mendekat atau menawarkan pelukan.",
  },
  {
    number: "3",
    title: "Cerminkan perasaannya, bukan faktanya",
    detail: "“Kamu merasa diserang dan tidak dipercaya—benar begitu?”",
  },
];

export default async function DashboardPage() {
  const logCount = await prisma.triggerLog.count();
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mb-2 text-sm font-medium text-[#2b7661]">{dateLabel}</p>
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Ruang untuk kembali tenang.
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Ambil satu langkah kecil. Kamu boleh hadir dengan empati sekaligus
            menjaga batasan yang aman.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200">
          <ShieldCheck size={15} className="text-[#2b7661]" />
          Ruang refleksi pribadi
        </span>
      </div>

      <section
        aria-labelledby="protocol-title"
        className="overflow-hidden rounded-[28px] bg-[#2b5876] p-5 text-white shadow-sm sm:p-8"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <Heart size={20} />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c5e1d4]">
              Protokol 3 detik · pertolongan pertama
            </p>
            <h2
              id="protocol-title"
              className="mt-2 text-xl font-semibold leading-snug sm:text-2xl"
            >
              Saat sistem alarm tubuh aktif, berpikir jernih bisa terasa lebih
              sulit.
            </h2>
          </div>
        </div>

        <p className="mt-5 rounded-2xl border border-white/15 bg-white/10 p-4 text-sm font-semibold leading-6 text-white sm:text-base">
          JANGAN menjelaskan. JANGAN menginterogasi detail. JANGAN membela diri.
        </p>
        <p className="mt-2 text-xs leading-5 text-white/70">
          “Amygdala hijack” adalah istilah populer, bukan diagnosis atau
          gambaran literal bahwa otak berhenti bekerja. Prioritaskan rasa aman
          dan dengarkan kebutuhan saat ini.
        </p>

        <ol className="mt-5 grid gap-3 md:grid-cols-3">
          {protocolSteps.map((step) => (
            <li
              key={step.number}
              className="flex gap-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4"
            >
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#dceee5] text-xs font-bold text-[#245848]">
                {step.number}
              </span>
              <span>
                <span className="block text-sm font-semibold">{step.title}</span>
                <span className="mt-1 block text-xs leading-5 text-white/75">
                  {step.detail}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 grid items-stretch gap-6 xl:grid-cols-2">
        <BreathingGuide />
        <BoundaryScripts />
      </section>

      <section className="mt-6 grid items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <HabitTracker />
        <div className="rounded-2xl bg-[#f0ece4] p-5 sm:p-6">
          <span className="flex size-10 items-center justify-center rounded-xl bg-white/80 text-[#8a6c3e]">
            <MessageCircleHeart size={19} />
          </span>
          <h2 className="mt-4 font-semibold text-slate-900">
            Jaga dirimu juga.
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-700">
            Mendampingi bukan berarti menerima bentakan, hinaan, atau ancaman.
            Jeda yang disepakati dan batasan yang konsisten dapat menjaga
            percakapan tetap aman bagi kalian berdua.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2 text-xs text-slate-600">
              <Volume2 size={15} /> {logCount} catatan refleksi tersimpan
            </span>
            <Link
              href="/panduan-npd"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#2b5876] hover:underline"
            >
              Baca panduan batasan <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
