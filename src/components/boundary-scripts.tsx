"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Hand, Shield, Timer } from "lucide-react";

const scripts = [
  {
    id: "acknowledge",
    title: "Mengakui tanpa debat",
    icon: Hand,
    text: "Aku dengar kamu sangat marah dan terluka. Aku ingin memahami perasaanmu. Kita bahas satu hal dulu, pelan-pelan.",
  },
  {
    id: "short-break",
    title: "Jeda 5 menit yang aman",
    icon: Timer,
    text: "Aku ingin tetap melanjutkan percakapan ini. Aku perlu 5 menit untuk ke kamar kecil dan mengambil minum. Aku akan kembali ke sini pukul [sebutkan waktu].",
  },
  {
    id: "verbal-boundary",
    title: "Menolak serangan verbal dengan lembut",
    icon: Shield,
    text: "Aku peduli dan ingin bicara, tetapi aku tidak bisa melanjutkan saat ada kata-kata yang menyerang. Aku akan berhenti sebentar dan kembali saat kita bisa bicara lebih aman.",
  },
] as const;

export function BoundaryScripts() {
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  function showToast(message: string) {
    setToast(message);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setToast(null), 2800);
  }

  function copyScript(id: string, text: string) {
    if (!navigator.clipboard) {
      setCopiedId(null);
      showToast("Clipboard tidak tersedia. Pilih dan salin kalimat secara manual.");
      return;
    }

    void navigator.clipboard.writeText(text).then(
      () => {
        setCopiedId(id);
        showToast("Kalimat berhasil disalin.");
      },
      () => {
        setCopiedId(null);
        showToast("Tidak dapat menyalin. Coba pilih kalimat secara manual.");
      },
    );
  }

  return (
    <section className="relative rounded-2xl bg-[#f0ece4] p-5 shadow-sm sm:p-6">
      <div className="mb-4">
        <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-white/80 text-[#8a6c3e]">
          <Shield size={20} />
        </span>
        <h2 className="font-semibold text-slate-900">
          Rem batasan aman
        </h2>
        <p className="mt-1 text-sm leading-5 text-slate-600">
          Skrip singkat untuk tetap peduli tanpa menerima hinaan.
        </p>
      </div>

      <div className="space-y-3">
        {scripts.map(({ id, title, icon: Icon, text }) => (
          <article
            key={id}
            className="rounded-xl border border-white/80 bg-white/75 p-4"
          >
            <div className="flex items-start gap-2">
              <Icon size={16} className="mt-0.5 shrink-0 text-[#80683e]" />
              <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-700">“{text}”</p>
            <button
              type="button"
              onClick={() => copyScript(id, text)}
              className="mt-3 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#2b5876] transition hover:bg-white"
            >
              {copiedId === id ? (
                <>
                  <Check size={14} /> Tersalin
                </>
              ) : (
                <>
                  <Copy size={14} /> Salin Kalimat
                </>
              )}
            </button>
          </article>
        ))}
      </div>

      <p className="mt-4 text-xs leading-5 text-slate-600">
        Jika ada risiko bahaya langsung, prioritaskan keselamatan dan cari
        bantuan tepercaya.
      </p>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg transition duration-200 lg:bottom-8 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {toast?.startsWith("copied-")
          ? "Kalimat berhasil disalin."
          : toast}
      </div>
    </section>
  );
}
