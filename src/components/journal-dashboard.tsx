"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import {
  Activity,
  CalendarDays,
  Clock3,
  Download,
  NotebookPen,
  Printer,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { triggerSources } from "@/lib/log-validation";
import { apiFetch } from "@/lib/api-url";

type TriggerLog = {
  id: string;
  date: string;
  triggerSource: string;
  emotionalScale: number;
  durationMinutes: number;
  wifeReaction: string;
  husbandAction: string;
  whatWorked: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTriggerLog(value: unknown): value is TriggerLog {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.date === "string" &&
    typeof value.triggerSource === "string" &&
    typeof value.emotionalScale === "number" &&
    typeof value.durationMinutes === "number" &&
    typeof value.wifeReaction === "string" &&
    typeof value.husbandAction === "string" &&
    typeof value.whatWorked === "string"
  );
}

function isTriggerLogList(value: unknown): value is TriggerLog[] {
  return Array.isArray(value) && value.every(isTriggerLog);
}

function localDateInput() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(value));
}

function csvCell(value: string) {
  const safeValue = /^[\t\r\n ]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

async function getApiError(response: Response) {
  const body: unknown = await response.json();
  return isRecord(body) && typeof body.error === "string"
    ? body.error
    : "Permintaan belum berhasil. Coba lagi.";
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Terjadi kesalahan. Coba lagi.";
}

export function JournalDashboard() {
  const [logs, setLogs] = useState<TriggerLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [date, setDate] = useState(localDateInput);
  const [triggerSource, setTriggerSource] = useState("");
  const [emotionalScale, setEmotionalScale] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(15);
  const [wifeReaction, setWifeReaction] = useState("");
  const [husbandAction, setHusbandAction] = useState("");
  const [whatWorked, setWhatWorked] = useState("");

  useEffect(() => {
    let active = true;

    apiFetch("/api/logs", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await getApiError(response));
        }

        const data: unknown = await response.json();
        if (!isTriggerLogList(data)) {
          throw new Error("Data jurnal dari server tidak valid.");
        }

        if (active) {
          setLogs(data);
          setError(null);
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(errorMessage(requestError));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const monthLogs = useMemo(() => {
    const currentMonth = new Date().toISOString().slice(0, 7);
    return logs.filter((log) => log.date.slice(0, 7) === currentMonth);
  }, [logs]);

  const statistics = useMemo(() => {
    if (monthLogs.length === 0) {
      return {
        averageScale: null,
        averageDuration: null,
        mostCommonSource: null,
      };
    }

    const sourceCounts = new Map<string, number>();
    for (const log of monthLogs) {
      sourceCounts.set(
        log.triggerSource,
        (sourceCounts.get(log.triggerSource) ?? 0) + 1,
      );
    }

    const mostCommonSource = [...sourceCounts.entries()].sort(
      (left, right) => right[1] - left[1],
    )[0][0];

    return {
      averageScale:
        monthLogs.reduce((sum, log) => sum + log.emotionalScale, 0) /
        monthLogs.length,
      averageDuration:
        monthLogs.reduce((sum, log) => sum + log.durationMinutes, 0) /
        monthLogs.length,
      mostCommonSource,
    };
  }, [monthLogs]);

  async function submitLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSaving(true);

    try {
      const response = await apiFetch("/api/logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          triggerSource,
          emotionalScale,
          durationMinutes,
          wifeReaction,
          husbandAction,
          whatWorked,
        }),
      });

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      const data: unknown = await response.json();
      if (!isTriggerLog(data)) {
        throw new Error("Data jurnal yang disimpan tidak valid.");
      }

      setLogs((current) =>
        [data, ...current].sort(
          (left, right) =>
            new Date(right.date).getTime() - new Date(left.date).getTime(),
        ),
      );
      setDate(localDateInput());
      setTriggerSource("");
      setEmotionalScale(5);
      setDurationMinutes(15);
      setWifeReaction("");
      setHusbandAction("");
      setWhatWorked("");
      setNotice("Catatan berhasil disimpan.");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteLog(log: TriggerLog) {
    if (!window.confirm("Hapus catatan jurnal ini?")) {
      return;
    }

    setIsDeleting(log.id);
    setError(null);

    try {
      const response = await apiFetch(`/api/logs/${log.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await getApiError(response));
      }

      setLogs((current) => current.filter((entry) => entry.id !== log.id));
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setIsDeleting(null);
    }
  }

  function exportCsv() {
    const rows = [
      [
        "Tanggal",
        "Sumber pemicu",
        "Intensitas emosi (1-10)",
        "Durasi (menit)",
        "Reaksi yang diamati",
        "Tindakan pendamping",
        "Yang terasa membantu",
      ],
      ...logs.map((log) => [
        log.date.slice(0, 10),
        log.triggerSource,
        String(log.emotionalScale),
        String(log.durationMinutes),
        log.wifeReaction,
        log.husbandAction,
        log.whatWorked,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `ruang-aman-jurnal-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const numberFormat = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  });

  return (
    <div>
      <div className="no-print mb-8">
        <span className="mb-4 flex size-11 items-center justify-center rounded-2xl bg-[#f2eee7] text-[#8a6c3e]">
          <NotebookPen size={21} />
        </span>
        <p className="mb-2 text-sm font-medium text-[#8a6c3e]">
          Pelacak pola pemicu & evaluasi
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
          Catat untuk memahami, bukan menyalahkan.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
          Refleksi singkat membantu melihat konteks dan hal yang terasa
          menolong. Fokus pada pola, bukan mencari siapa yang salah.
        </p>
      </div>

      {notice && (
        <p
          role="status"
          className="no-print mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="no-print mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {error}
        </p>
      )}

      <form
        onSubmit={submitLog}
        className="no-print mb-7 space-y-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
      >
        <div>
          <h2 className="font-semibold text-slate-900">Catatan baru</h2>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Isi seperlunya setelah suasana mereda. Hindari informasi pribadi
            yang tidak diperlukan.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Tanggal
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Sumber pemicu
            <select
              value={triggerSource}
              onChange={(event) => setTriggerSource(event.target.value)}
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            >
              <option value="" disabled>
                Pilih sumber
              </option>
              {triggerSources.map((source) => (
                <option key={source} value={source}>
                  {source}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid items-start gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Intensitas emosi
            <span className="ml-2 rounded-full bg-[#edf4f0] px-2 py-0.5 text-xs font-semibold text-[#335d50]">
              {emotionalScale}/10
            </span>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={emotionalScale}
              onChange={(event) => setEmotionalScale(Number(event.target.value))}
              aria-label={`Intensitas emosi ${emotionalScale} dari 10`}
              className="mt-3 block w-full accent-[#2b7661]"
            />
            <span className="mt-1 flex justify-between text-[11px] font-normal text-slate-500">
              <span>Rendah</span>
              <span>Tinggi</span>
            </span>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Estimasi durasi konflik (menit)
            <input
              type="number"
              min="0"
              max="1440"
              step="1"
              value={durationMinutes}
              onChange={(event) =>
                setDurationMinutes(Number(event.target.value))
              }
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Reaksi yang kamu amati
          <textarea
            value={wifeReaction}
            onChange={(event) => setWifeReaction(event.target.value)}
            maxLength={5000}
            required
            rows={2}
            placeholder="Catat secara netral apa yang ia rasakan atau lakukan..."
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Tindakan yang kamu lakukan
          <textarea
            value={husbandAction}
            onChange={(event) => setHusbandAction(event.target.value)}
            maxLength={5000}
            required
            rows={2}
            placeholder="Apa yang kamu katakan atau lakukan?"
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Catatan: apa yang paling efektif meredakan situasi?
          <textarea
            value={whatWorked}
            onChange={(event) => setWhatWorked(event.target.value)}
            maxLength={5000}
            required
            rows={2}
            placeholder="Contoh: memberi ruang dan menyepakati waktu untuk kembali bicara..."
            className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
          />
        </label>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-xl bg-[#2b5876] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21475f] disabled:cursor-wait disabled:opacity-60 sm:w-auto"
        >
          {isSaving ? "Menyimpan..." : "Simpan refleksi"}
        </button>
      </form>

      <section className="printable-report">
        <div className="mb-5 hidden print:block">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ruang Aman Suami · Laporan refleksi
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">
            Ringkasan pola pemicu
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Dicetak{" "}
            {new Intl.DateTimeFormat("id-ID", {
              dateStyle: "long",
              timeStyle: "short",
            }).format(new Date())}
          </p>
        </div>

        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">
              Ringkasan bulan ini
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Statistik deskriptif dari catatan, bukan penilaian klinis.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
            >
              <Download size={15} /> Ekspor ke CSV
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#2b5876] px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-[#21475f] disabled:opacity-40"
            >
              <Printer size={15} /> Cetak Ringkasan untuk Psikolog
            </button>
          </div>
        </div>

        <div className="printable-stats mb-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard
            icon={<CalendarDays size={18} />}
            label="Kejadian bulan ini"
            value={String(monthLogs.length)}
            detail="catatan"
          />
          <StatCard
            icon={<Activity size={18} />}
            label="Rata-rata intensitas"
            value={
              statistics.averageScale === null
                ? "—"
                : numberFormat.format(statistics.averageScale)
            }
            detail="dari 10"
          />
          <StatCard
            icon={<Clock3 size={18} />}
            label="Rata-rata durasi"
            value={
              statistics.averageDuration === null
                ? "—"
                : numberFormat.format(statistics.averageDuration)
            }
            detail="menit"
          />
          <StatCard
            icon={<ShieldCheck size={18} />}
            label="Pemicu terbanyak"
            value={statistics.mostCommonSource ?? "—"}
            detail={statistics.mostCommonSource ? "bulan ini" : "belum ada data"}
            compact
          />
        </div>

        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="font-semibold text-slate-900">Riwayat refleksi</h2>
            <p className="mt-1 text-xs text-slate-500">
              {logs.length} catatan · urut dari yang terbaru
            </p>
          </div>
        </div>

        {isLoading ? (
          <p className="rounded-2xl bg-white p-6 text-sm text-slate-500">
            Memuat jurnal...
          </p>
        ) : logs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center">
            <NotebookPen size={24} className="mx-auto text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Belum ada catatan
            </p>
            <p className="mt-1 text-xs leading-5 text-slate-500">
              Setelah situasi mereda, catat apa yang terjadi dan apa yang
              membantu.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {logs.map((log) => (
              <article
                key={log.id}
                className="printable-entry rounded-2xl border border-transparent bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#edf4f0] px-3 py-1 text-xs font-medium text-[#335d50] print:border print:border-slate-300 print:bg-white print:text-slate-800">
                      {log.triggerSource}
                    </span>
                    <time
                      dateTime={log.date}
                      className="text-xs text-slate-500"
                    >
                      {formatDate(log.date)}
                    </time>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteLog(log)}
                    disabled={isDeleting === log.id}
                    aria-label={`Hapus catatan ${formatDate(log.date)}`}
                    className="no-print inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 size={14} />
                    {isDeleting === log.id ? "Menghapus..." : "Hapus"}
                  </button>
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Intensitas {log.emotionalScale}/10 · {log.durationMinutes}{" "}
                  menit
                </p>
                <div className="mt-3 grid gap-3 text-sm leading-6 sm:grid-cols-3">
                  <PrintField label="Reaksi yang diamati" value={log.wifeReaction} />
                  <PrintField label="Tindakan pendamping" value={log.husbandAction} />
                  <PrintField label="Yang terasa membantu" value={log.whatWorked} />
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-6 text-[11px] leading-5 text-slate-500 print:mt-4">
          Catatan ini merupakan refleksi pribadi dan bukan diagnosis. Bagikan
          hanya atas pilihanmu sendiri.
        </p>
      </section>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  detail,
  compact = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  compact?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200/80 sm:p-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-[#f2eee7] text-[#8a6c3e]">
        {icon}
      </span>
      <p className="mt-3 text-[11px] leading-4 text-slate-500">{label}</p>
      <p
        className={`mt-1 font-semibold text-slate-900 ${
          compact ? "break-words text-sm leading-5" : "text-2xl"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[10px] text-slate-500">{detail}</p>
    </div>
  );
}

function PrintField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1 whitespace-pre-wrap text-slate-700">{value}</p>
    </div>
  );
}
