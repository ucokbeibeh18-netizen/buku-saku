import type { Metadata } from "next";
import { BookOpenText, MessageCircleHeart } from "lucide-react";
import { TemplateLibrary } from "@/components/template-library";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Kamus Validasi" };
export const dynamic = "force-dynamic";

export default async function KamusChatPage() {
  const templates = await prisma.chatTemplate.findMany({
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <div className="mb-8">
        <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-[#e6f0ed] text-[#2b7661]">
          <BookOpenText size={22} />
        </span>
        <p className="mb-2 text-sm font-medium text-[#2b7661]">
          Kamus validasi & latihan
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Kata-kata yang memberi ruang.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Pilih skrip sebagai titik awal, sesuaikan dengan keadaan, dan
          sampaikan dengan tulus. Tidak ada kalimat ajaib yang cocok untuk
          semua orang.
        </p>
      </div>

      <div className="mb-6 flex gap-3 rounded-2xl border border-[#d9e8e2] bg-[#edf4f0] p-4 text-sm leading-6 text-[#335d50]">
        <MessageCircleHeart size={19} className="mt-0.5 shrink-0" />
        <p>
          Validasi berarti mengakui perasaan yang ia alami—bukan harus
          menyetujui semua hal atau mengabaikan batasanmu sendiri.
        </p>
      </div>

      <TemplateLibrary templates={templates} />
    </div>
  );
}
