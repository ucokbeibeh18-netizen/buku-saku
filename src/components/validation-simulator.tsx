"use client";

import { useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";

const cases = [
  {
    situation:
      "Istrimu mengirim pesan panjang penuh emosi karena merasa difitnah rekan kerja di tempat kerja baru.",
    options: [
      {
        text: "Mungkin kamu salah paham. Jangan terlalu dipikirkan.",
        score: 0,
        feedback:
          "Ini mengecilkan pengalamannya. Coba akui dampak emosinya dahulu tanpa menyimpulkan apa yang terjadi.",
      },
      {
        text: "Kedengarannya menyakitkan, apalagi di tempat baru. Aku membaca ceritamu. Kamu ingin didengarkan dulu?",
        score: 2,
        feedback:
          "Tepat: kamu mengakui perasaannya, menunjukkan kehadiran, dan bertanya kebutuhannya tanpa menginterogasi.",
      },
      {
        text: "Besok aku telepon atasanmu dan kita selesaikan ini.",
        score: 1,
        feedback:
          "Niat membantu terlihat, tetapi melompat ke solusi bisa mengambil alih kendali. Tanyakan dulu apakah ia ingin bantuan.",
      },
    ],
  },
  {
    situation:
      "Kamu sempat mengirim chat “tenangin diri dulu”. Ia membalas, “Kamu selalu menyuruhku diam.”",
    options: [
      {
        text: "Maaf, pesanku tadi terdengar menyuruhmu diam. Aku ingin mendengar, bukan menghindar. Kamu mau cerita?",
        score: 2,
        feedback:
          "Tepat: kamu mengakui dampak kata-katamu dan membuka ruang untuk mendengar, tanpa membela niat terlebih dahulu.",
      },
      {
        text: "Aku cuma berusaha membantu. Kamu salah paham lagi.",
        score: 0,
        feedback:
          "Membela niat dan menyebutnya salah paham dapat membuat dampaknya terasa diabaikan. Coba akui bagaimana pesan itu terdengar.",
      },
      {
        text: "Ya sudah, aku tidak akan chat lagi.",
        score: 0,
        feedback:
          "Menarik diri sebagai balasan bisa terasa seperti hukuman. Perbaiki pesan sambil tetap memberi ruang bila ia memintanya.",
      },
    ],
  },
  {
    situation:
      "Setelah perbedaan pendapat, istrimu diam dan mengatakan belum ingin bicara.",
    options: [
      {
        text: "Kalau kamu diam terus, aku juga tidak peduli.",
        score: 0,
        feedback:
          "Ancaman untuk ikut menjauh bisa memperbesar rasa tidak aman. Hormati ruangnya tanpa menghukum.",
      },
      {
        text: "Aku tetap di sini dan tidak akan memaksamu bicara. Kabari aku saat siap.",
        score: 2,
        feedback:
          "Tepat: kamu menghormati pilihannya dan menegaskan kehadiran tanpa menuntut respons segera.",
      },
      {
        text: "Aku akan tanya terus sampai kamu menjawab.",
        score: 0,
        feedback:
          "Mendesak jawaban dapat membuatnya merasa tidak punya ruang. Tawarkan waktu dan pilihan untuk kembali bicara.",
      },
    ],
  },
  {
    situation:
      "Percakapan memanas. Kamu ingin mengakui kemarahannya tetapi tidak sanggup melanjutkan saat ada hinaan.",
    options: [
      {
        text: "Aku dengar kamu marah. Aku ingin memahami, tetapi aku tidak bisa bicara saat saling menghina. Kita jeda sebentar dan kembali pukul 20.15.",
        score: 2,
        feedback:
          "Tepat: kamu mengakui emosi, menyebut batasan pada perilaku, dan memberi waktu yang jelas untuk kembali.",
      },
      {
        text: "Kamu memang selalu kasar dan tidak masuk akal.",
        score: 0,
        feedback:
          "Label dan serangan balik cenderung memperburuk konflik. Nyatakan perilaku yang tidak bisa diterima dan batasanmu secara spesifik.",
      },
      {
        text: "Terserah, aku akan menerima apa pun supaya kamu tenang.",
        score: 0,
        feedback:
          "Mengabaikan batasan diri bukan syarat untuk mendampingi. Kamu bisa tetap peduli sambil menghentikan percakapan yang menyakiti.",
      },
    ],
  },
  {
    situation:
      "Kamu mulai kewalahan dan perlu ke kamar kecil atau mengambil minum sebelum melanjutkan obrolan.",
    options: [
      {
        text: "Aku pergi. Jangan cari aku.",
        score: 0,
        feedback:
          "Pergi tanpa kepastian bisa terasa seperti ditinggalkan. Jika aman, jelaskan durasi jeda dan kapan kamu kembali.",
      },
      {
        text: "Aku butuh 5 menit untuk ambil minum. Aku ingin lanjut bicara dan akan kembali ke sini pukul 20.15.",
        score: 2,
        feedback:
          "Tepat: alasan, durasi, dan janji kembali disampaikan jelas. Pastikan kamu menepati waktu itu.",
      },
      {
        text: "Kamu harus berhenti sekarang atau aku tidak akan kembali.",
        score: 0,
        feedback:
          "Ultimatum bisa terdengar mengancam. Sampaikan kebutuhan jedamu sebagai batasan diri, bukan hukuman.",
      },
    ],
  },
] as const;

export function ValidationSimulator() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const score = Object.entries(answers).reduce(
    (total, [caseIndex, optionIndex]) =>
      total + cases[Number(caseIndex)].options[optionIndex].score,
    0,
  );
  const answeredCount = Object.keys(answers).length;

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#edf4f0] p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#2b7661]">
            <Sparkles size={19} />
          </span>
          <div>
            <h2 className="font-semibold text-slate-900">
              Latihan memilih respons
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-600">
              Pilih balasan yang menurutmu paling membantu. Setiap pilihan
              langsung mendapat skor dan umpan balik.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#335d50]">
            Skor {score}/{cases.length * 2}
          </span>
          <button
            type="button"
            onClick={() => setAnswers({})}
            disabled={answeredCount === 0}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 hover:bg-white disabled:opacity-40"
          >
            <RotateCcw size={14} /> Ulangi
          </button>
        </div>
      </div>

      <p className="mb-4 text-xs text-slate-500">
        {answeredCount} dari {cases.length} situasi dijawab · Tidak ada satu
        kalimat yang cocok untuk semua keadaan.
      </p>

      <div className="space-y-4">
        {cases.map((scenario, caseIndex) => {
          const selectedOption = answers[caseIndex];
          const selected =
            selectedOption === undefined
              ? null
              : scenario.options[selectedOption];

          return (
            <article
              key={scenario.situation}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#f0ece4] text-xs font-bold text-[#80683e]">
                  {caseIndex + 1}
                </span>
                <h3 className="text-sm font-semibold leading-6 text-slate-900">
                  {scenario.situation}
                </h3>
              </div>

              <div className="mt-4 grid gap-2">
                {scenario.options.map((option, optionIndex) => {
                  const isSelected = selectedOption === optionIndex;
                  return (
                    <button
                      key={option.text}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() =>
                        setAnswers((current) => ({
                          ...current,
                          [caseIndex]: optionIndex,
                        }))
                      }
                      className={`flex items-start gap-3 rounded-xl border p-3 text-left text-sm leading-6 transition ${
                        isSelected
                          ? option.score === 2
                            ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                            : option.score === 1
                              ? "border-amber-300 bg-amber-50 text-amber-950"
                              : "border-rose-200 bg-rose-50 text-rose-950"
                          : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-current"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && <Check size={12} />}
                      </span>
                      {option.text}
                    </button>
                  );
                })}
              </div>

              {selected && (
                <div
                  role="status"
                  className={`mt-3 rounded-xl px-4 py-3 text-sm leading-6 ${
                    selected.score === 2
                      ? "bg-emerald-50 text-emerald-900"
                      : selected.score === 1
                        ? "bg-amber-50 text-amber-900"
                        : "bg-rose-50 text-rose-900"
                  }`}
                >
                  <span className="font-semibold">
                    {selected.score === 2
                      ? "Pilihan suportif · +2"
                      : selected.score === 1
                        ? "Ada niat baik · +1"
                        : "Coba pendekatan lain · +0"}
                  </span>{" "}
                  {selected.feedback}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
