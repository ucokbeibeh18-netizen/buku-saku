"use client";

import { useEffect, useRef, useState } from "react";
import {
  Copy,
  HeartHandshake,
  MessageCircleHeart,
  ScrollText,
} from "lucide-react";

const topics = [
  {
    title: "Internalizer: menyerap kesalahan ke dalam diri",
    body: "Dalam sebagian pengalaman relasi yang penuh kritik atau penyangkalan, seseorang dapat belajar menyalahkan diri, meragukan penilaiannya sendiri, atau menahan kebutuhan agar suasana tetap terkendali. “Internalizer” adalah istilah untuk pola coping yang kadang dipakai dalam pembahasan populer—bukan tipe diagnosis, dan tidak menggambarkan semua penyintas.",
  },
  {
    title: "Role reversal: ketika peran keluarga terbalik",
    body: "Pembalikan peran atau parentifikasi terjadi ketika anak memikul tanggung jawab emosional maupun praktis yang biasanya menjadi tanggung jawab orang dewasa. Pengalaman ini dapat memengaruhi rasa bersalah dan batasan di kemudian hari, tetapi penyebab dan dampaknya berbeda pada setiap orang dan tidak khusus pada NPD.",
  },
  {
    title: "Mengapa pemicu kecil bisa terasa besar?",
    body: "Nada menghakimi, ketidakpastian, atau konflik di lingkungan luar kadang mengingatkan seseorang pada pengalaman lama dan memunculkan rasa takut atau kewaspadaan yang kuat. Kemiripan itu tidak membuktikan situasi sekarang sama dengan masa lalu. Tanyakan makna situasi baginya, dengarkan tanpa menginterogasi, dan tetap periksa konteks saat ini.",
  },
] as const;

const scripts = [
  {
    title: "Menyepakati aturan bertengkar sehat",
    description:
      "Ajak bicara ketika kalian berdua cukup tenang. Aturan bisa dibicarakan dan disepakati bersama.",
    text: "Belakangan aku memikirkan pertengkaran kita. Kalau kamu siap, bisakah kita menyepakati aturan saat berbeda pendapat: tanpa hinaan atau ancaman, membahas satu hal pada satu waktu, dan boleh meminta jeda dengan waktu kembali yang jelas? Aku juga ingin mendengar aturan apa yang penting buatmu.",
  },
  {
    title: "Mengevaluasi pekerjaan atau lingkungan yang menekan",
    description:
      "Mulai dari rasa ingin tahu, bukan menyuruhnya langsung keluar atau membuat keputusan.",
    text: "Aku ingin tahu kabarmu soal tempat kerja belakangan ini, bukan menentukan keputusan untukmu. Ada hal yang terasa menekan atau tidak aman? Kamu ingin aku mendengarkan dulu, atau kita memikirkan pilihan bersama?",
  },
  {
    title: "Menjaga batasan finansial rumah tangga",
    description:
      "Bicarakan anggaran dan bantuan untuk pihak luar sebagai keputusan bersama yang transparan.",
    text: "Aku ingin kita melindungi kebutuhan rumah tangga sekaligus membicarakan bantuan untuk keluarga dengan tenang. Bisakah kita menyepakati batas jumlah yang aman dan membahas bersama keputusan di luar batas itu? Aku ingin keputusan ini jelas dan adil untuk kita berdua.",
  },
] as const;

export function NpdGuideSections() {
  const [activeTab, setActiveTab] = useState<"understanding" | "scripts">(
    "understanding",
  );
  const [toast, setToast] = useState<string | null>(null);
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

  function copyScript(text: string) {
    if (!navigator.clipboard) {
      showToast("Clipboard tidak tersedia. Pilih dan salin teks secara manual.");
      return;
    }

    void navigator.clipboard.writeText(text).then(
      () => showToast("Skrip berhasil disalin."),
      () => showToast("Tidak dapat menyalin. Coba pilih teks secara manual."),
    );
  }

  return (
    <section>
      <div
        role="tablist"
        aria-label="Bagian panduan"
        className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          id="understanding-tab"
          aria-controls="understanding-panel"
          aria-selected={activeTab === "understanding"}
          onClick={() => setActiveTab("understanding")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:text-sm ${
            activeTab === "understanding"
              ? "bg-white text-[#2b5876] shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <HeartHandshake size={16} /> Memahami pengalaman
        </button>
        <button
          type="button"
          role="tab"
          id="scripts-tab"
          aria-controls="scripts-panel"
          aria-selected={activeTab === "scripts"}
          onClick={() => setActiveTab("scripts")}
          className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-xs font-semibold transition sm:text-sm ${
            activeTab === "scripts"
              ? "bg-white text-[#2b5876] shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ScrollText size={16} /> Obrolan damai
        </button>
      </div>

      {activeTab === "understanding" ? (
        <div
          role="tabpanel"
          id="understanding-panel"
          aria-labelledby="understanding-tab"
          className="space-y-3"
        >
          <div className="mb-4 flex items-start gap-3 rounded-2xl bg-[#f0ece4] p-4 text-sm leading-6 text-slate-700">
            <MessageCircleHeart
              size={18}
              className="mt-0.5 shrink-0 text-[#80683e]"
            />
            <p>
              Istilah berikut merangkum pola yang mungkin dialami sebagian
              orang. Gunakan untuk memahami dampak, bukan mengasumsikan riwayat
              atau niat seseorang.
            </p>
          </div>
          {topics.map((topic) => (
            <details
              key={topic.title}
              className="group rounded-2xl bg-white shadow-sm ring-1 ring-slate-200/80"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-semibold text-slate-900 marker:hidden">
                <span>{topic.title}</span>
                <span
                  aria-hidden="true"
                  className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#edf4f0] text-[#2b7661] transition group-open:rotate-45"
                >
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 text-sm leading-6 text-slate-600">
                {topic.body}
              </p>
            </details>
          ))}
        </div>
      ) : (
        <div
          role="tabpanel"
          id="scripts-panel"
          aria-labelledby="scripts-tab"
        >
          <div className="mb-4 rounded-2xl border border-[#d9e8e2] bg-[#edf4f0] p-4 text-sm leading-6 text-[#335d50]">
            Jika terasa sesuai, ajak bicara satu atau dua hari setelah konflik
            mereda—bukan sebagai tenggat. Pastikan kalian berdua siap; ia boleh
            memilih waktu lain atau tidak membahasnya sekarang.
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {scripts.map((script) => (
              <article
                key={script.title}
                className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-[#2b7661]">
                  Naskah obrolan
                </p>
                <h2 className="mt-2 font-semibold text-slate-900">
                  {script.title}
                </h2>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {script.description}
                </p>
                <blockquote className="mt-4 rounded-xl bg-[#f5f8f5] p-4 text-sm leading-6 text-slate-700">
                  “{script.text}”
                </blockquote>
                <button
                  type="button"
                  onClick={() => copyScript(script.text)}
                  className="mt-3 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-[#2b5876] transition hover:bg-slate-50"
                >
                  <Copy size={14} /> Salin Teks
                </button>
              </article>
            ))}
          </div>
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-lg transition duration-200 lg:bottom-8 ${
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
        }`}
      >
        {toast}
      </div>
    </section>
  );
}
