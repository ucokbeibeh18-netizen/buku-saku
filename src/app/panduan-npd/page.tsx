import type { Metadata } from "next";
import {
  HeartHandshake,
  LifeBuoy,
  Shield,
} from "lucide-react";
import { NpdGuideSections } from "@/components/npd-guide";

export const metadata: Metadata = { title: "Panduan NPD" };

export default function PanduanNpdPage() {
  return (
    <div>
      <div className="mb-8">
        <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-[#e6f0ed] text-[#2b7661]">
          <HeartHandshake size={22} />
        </span>
        <p className="mb-2 text-sm font-medium text-[#2b7661]">
          Edukasi & naskah damai
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Memahami tanpa kehilangan diri.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Pelajari ringkasan teori trauma kompleks, attachment, parentifikasi,
          dan validasi—dilengkapi sumber bacaan. Kerangka ini membantu memahami
          kemungkinan pengalaman, bukan memberi label atau diagnosis.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#d9e8e2] bg-[#edf4f0] p-4 text-sm leading-6 text-[#335d50]">
        <Shield size={18} className="mt-0.5 shrink-0" />
        <p>
          NPD adalah diagnosis klinis yang hanya dapat ditegakkan tenaga
          profesional. Fokuslah pada perilaku yang dialami, kebutuhan, dan
          keselamatan—bukan mendiagnosis pasangan atau anggota keluarga.
        </p>
      </div>

      <NpdGuideSections />

      <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-900">
        <LifeBuoy size={19} className="mt-0.5 shrink-0 text-rose-700" />
        <p>
          Jika ada ancaman, kekerasan, atau bahaya langsung, utamakan jarak dan
          keselamatan. Hubungi layanan darurat atau orang tepercaya; skrip
          komunikasi tidak menggantikan bantuan profesional.
        </p>
      </div>
    </div>
  );
}
