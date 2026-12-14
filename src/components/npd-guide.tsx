"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpenText,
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

const theories = [
  {
    title: "Trauma kompleks: gejala trauma dan dampaknya pada diri",
    authors: "WHO ICD-11; ringkasan klinis NHS",
    idea:
      "Dalam ICD-11, complex PTSD mencakup gejala PTSD dan kesulitan yang menetap dalam pengaturan emosi, gambaran diri, serta hubungan. Itu berbeda dari anggapan bahwa seseorang hanya “terlalu sensitif” atau sengaja mencari konflik.",
    application:
      "Sebagai pendamping, mulai dari rasa aman, dengarkan tanpa mendesak detail, dan tanyakan dukungan apa yang diinginkan. Respons seseorang bisa berubah: ada yang mudah waspada, mati rasa, atau menarik diri.",
    limit:
      "Ini kriteria klinis untuk tenaga profesional, bukan alat untuk mendiagnosis istri atau menyimpulkan bahwa setiap konflik berasal dari trauma.",
    sources: [
      {
        label: "WHO — ICD-11: Complex post-traumatic stress disorder",
        href: "https://icd.who.int/browse/2024-01/mms/en#585833559",
      },
      {
        label: "NHS — PTSD dan complex PTSD",
        href: "https://www.nhs.uk/mental-health/conditions/ptsd-post-traumatic-stress-disorder/",
      },
    ],
  },
  {
    title: "Teori attachment: pengalaman aman membentuk harapan relasi",
    authors: "John Bowlby; dikembangkan oleh Mary Ainsworth",
    idea:
      "Teori attachment membahas kebutuhan membangun ikatan dengan pengasuh dan bagaimana pengalaman relasi awal ikut membentuk harapan tentang kedekatan, keamanan, dan respons orang lain.",
    application:
      "Ketidakpastian atau jarak saat konflik mungkin terasa sangat mengancam bagi sebagian orang. Kejelasan seperti “aku perlu 5 menit, aku akan kembali” dapat lebih membantu daripada pergi tanpa kabar.",
    limit:
      "Pola attachment bukan takdir, bukan diagnosis, dan tidak bisa ditebak hanya dari satu reaksi. Tanyakan pengalaman orang itu sendiri, jangan menempelkan label gaya attachment.",
    sources: [
      {
        label: "APA Dictionary of Psychology — Attachment theory",
        href: "https://dictionary.apa.org/attachment-theory",
      },
    ],
  },
  {
    title: "Parentifikasi: saat anak mengambil peran orang dewasa",
    authors: "Riset keluarga dan perkembangan; tinjauan sistematis Dariotis dkk. (2023)",
    idea:
      "Pembalikan peran dapat terjadi ketika anak berulang kali memikul tugas praktis atau beban emosional yang tidak sesuai tahap perkembangannya—misalnya menjadi penengah, penghibur, atau tempat curhat orang tua.",
    application:
      "Pola ini dapat membantu menjelaskan mengapa seseorang merasa harus selalu mengurus emosi orang lain atau sulit mengatakan tidak. Tawarkan dukungan tanpa menjadikannya tanggung jawabmu untuk “memperbaiki” masa lalunya.",
    limit:
      "Tinjauan riset menemukan hasil yang beragam, termasuk kerentanan dan ketahanan. Parentifikasi tidak otomatis terjadi di semua keluarga, tidak membuktikan NPD, dan dampaknya tidak sama bagi setiap orang.",
    sources: [
      {
        label: "Dariotis dkk. — tinjauan sistematis tentang parentifikasi (2023)",
        href: "https://doi.org/10.3390/ijerph20136197",
      },
    ],
  },
  {
    title: "Respons ancaman: waspada, menghindar, atau merasa mati rasa",
    authors: "Pendidikan klinis trauma; gejala PTSD/C-PTSD",
    idea:
      "Saat merasa terancam, sebagian orang menjadi sangat waspada atau mudah tersulut; sebagian lain menghindar, membeku, atau merasa terputus dari emosi. Stres tinggi juga dapat membuat percakapan panjang dan tuntutan detail lebih sulit diproses.",
    application:
      "Gunakan kalimat pendek, nada rendah, dan satu pertanyaan pada satu waktu. Tanyakan izin sebelum menyentuh atau memeluk. Kalau salah satu dari kalian kewalahan, jeda dengan durasi dan waktu kembali yang jelas.",
    limit:
      "Ungkapan “amygdala hijack” hanyalah metafora populer—otak logis tidak benar-benar mati. Respons stres bukan alasan untuk menerima hinaan atau mengabaikan keselamatan.",
    sources: [
      {
        label: "NHS — gejala PTSD dan complex PTSD",
        href: "https://www.nhs.uk/mental-health/conditions/ptsd-post-traumatic-stress-disorder/",
      },
      {
        label: "WHO — ICD-11: Complex post-traumatic stress disorder",
        href: "https://icd.who.int/browse/2024-01/mms/en#585833559",
      },
    ],
  },
  {
    title: "DBT: validasi mengakui perasaan, bukan membenarkan semua tindakan",
    authors: "Marsha M. Linehan — Dialectical Behavior Therapy",
    idea:
      "DBT menggabungkan penerimaan dan perubahan. Validasi berarti berusaha menunjukkan bahwa kamu memahami pengalaman emosional seseorang dalam konteksnya; validasi tidak sama dengan menyetujui setiap kesimpulan atau perilaku.",
    application:
      "Contoh: “Aku paham kamu merasa tidak dipercaya” mengakui perasaan. Setelah itu, kamu tetap boleh berkata, “Aku ingin lanjut bicara, tapi tanpa saling menghina.” Empati dan batasan dapat hadir bersamaan.",
    limit:
      "Jangan memakai “validasi” sebagai teknik untuk mengendalikan pasangan atau memaksa konflik cepat selesai. Batasan harus jelas, konsisten, dan menghormati keselamatan kedua pihak.",
    sources: [
      {
        label: "Linehan — Cognitive-Behavioral Treatment of Borderline Personality Disorder",
        href: "https://www.guilford.com/books/Cognitive-Behavioral-Treatment-of-Borderline-Personality-Disorder/Linehan/9780898621839",
      },
    ],
  },
  {
    title: "Pendekatan trauma-informed: aman, transparan, dan memberi pilihan",
    authors: "SAMHSA — prinsip layanan yang peka terhadap trauma",
    idea:
      "Pendekatan trauma-informed menempatkan rasa aman, kepercayaan, kolaborasi, dukungan, serta suara dan pilihan individu sebagai prinsip penting. Tujuannya mengurangi risiko mengulang pengalaman kehilangan kendali.",
    application:
      "Tawarkan pilihan sederhana: “Mau didengarkan, ditemani, atau mencari solusi?” Minta persetujuan untuk pelukan, jelaskan jeda, dan hormati jawaban “belum mau bicara”.",
    limit:
      "Ini kerangka untuk bersikap lebih peka, bukan terapi dan bukan jaminan bahwa suatu respons pasti menenangkan. Dengarkan umpan balik pasangan dan sesuaikan.",
    sources: [
      {
        label: "SAMHSA — Concept of Trauma and Guidance for a Trauma-Informed Approach",
        href: "https://store.samhsa.gov/product/samhsas-concept-trauma-and-guidance-trauma-informed-approach/sma14-4884",
      },
    ],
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
  const [activeTab, setActiveTab] = useState<
    "understanding" | "theories" | "scripts"
  >("theories");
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
        className="mb-5 grid grid-cols-3 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          id="theories-tab"
          aria-controls="theories-panel"
          aria-selected={activeTab === "theories"}
          onClick={() => setActiveTab("theories")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-3 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            activeTab === "theories"
              ? "bg-white text-[#2b5876] shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <BookOpenText size={16} />
          <span className="sm:hidden">Teori</span>
          <span className="hidden sm:inline">Teori psikologi</span>
        </button>
        <button
          type="button"
          role="tab"
          id="understanding-tab"
          aria-controls="understanding-panel"
          aria-selected={activeTab === "understanding"}
          onClick={() => setActiveTab("understanding")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-3 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            activeTab === "understanding"
              ? "bg-white text-[#2b5876] shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <HeartHandshake size={16} />
          <span className="sm:hidden">Pola</span>
          <span className="hidden sm:inline">Pola pengalaman</span>
        </button>
        <button
          type="button"
          role="tab"
          id="scripts-tab"
          aria-controls="scripts-panel"
          aria-selected={activeTab === "scripts"}
          onClick={() => setActiveTab("scripts")}
          className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2 py-3 text-[11px] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
            activeTab === "scripts"
              ? "bg-white text-[#2b5876] shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <ScrollText size={16} />
          <span className="sm:hidden">Naskah</span>
          <span className="hidden sm:inline">Naskah damai</span>
        </button>
      </div>

      {activeTab === "theories" ? (
        <div
          role="tabpanel"
          id="theories-panel"
          aria-labelledby="theories-tab"
          className="space-y-4"
        >
          <div className="flex items-start gap-3 rounded-2xl border border-[#d9e8e2] bg-[#edf4f0] p-4 text-sm leading-6 text-[#335d50]">
            <BookOpenText size={18} className="mt-0.5 shrink-0" />
            <p>
              Anggap teori sebagai peta untuk memahami kemungkinan pengalaman,
              bukan label untuk memastikan apa yang terjadi pada seseorang.
              Baca ringkasan dan sumber aslinya; pengalaman setiap orang
              berbeda.
            </p>
          </div>
          {theories.map((theory) => (
            <article
              key={theory.title}
              className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#2b7661]">
                {theory.authors}
              </p>
              <h2 className="mt-2 text-base font-semibold leading-6 text-slate-900 sm:text-lg">
                {theory.title}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-6 text-slate-700">
                <p>
                  <strong className="text-slate-900">Gagasan utama: </strong>
                  {theory.idea}
                </p>
                <p>
                  <strong className="text-slate-900">
                    Relevansi untuk pendamping:{" "}
                  </strong>
                  {theory.application}
                </p>
                <p className="rounded-xl bg-[#f7f5f0] p-3 text-xs leading-5 text-slate-600">
                  <strong className="text-slate-800">
                    Batas interpretasi:{" "}
                  </strong>
                  {theory.limit}
                </p>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Sumber bacaan
                </p>
                <ul className="space-y-1.5">
                  {theory.sources.map((source) => (
                    <li key={source.href}>
                      <a
                        href={source.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium leading-5 text-[#2b5876] underline decoration-[#2b5876]/30 underline-offset-2 hover:decoration-[#2b5876]"
                      >
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      ) : activeTab === "understanding" ? (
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
