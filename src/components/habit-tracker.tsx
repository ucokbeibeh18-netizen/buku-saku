"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api-url";

type Habit = {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
};

function isHabit(value: unknown): value is Habit {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "description" in value &&
    typeof value.description === "string" &&
    "isCompleted" in value &&
    typeof value.isCompleted === "boolean"
  );
}

function isHabitList(value: unknown): value is Habit[] {
  return Array.isArray(value) && value.every(isHabit);
}

async function requestHabits(): Promise<Habit[]> {
  const response = await apiFetch("/api/habits", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Kebiasaan belum dapat dimuat. Coba muat ulang halaman.");
  }

  const data: unknown = await response.json();
  if (!isHabitList(data)) {
    throw new Error("Data kebiasaan dari server tidak valid.");
  }

  return data;
}

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Coba lagi.";
}

export function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const completedCount = habits.filter((habit) => habit.isCompleted).length;

  useEffect(() => {
    let active = true;

    requestHabits()
      .then((data) => {
        if (active) {
          setHabits(data);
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

  async function updateHabit(habit: Habit) {
    setPendingIds((current) => [...current, habit.id]);
    setError(null);

    try {
      const response = await apiFetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: !habit.isCompleted }),
      });

      if (!response.ok) {
        throw new Error("Perubahan belum tersimpan. Coba lagi.");
      }

      const data: unknown = await response.json();
      if (!isHabit(data)) {
        throw new Error("Data kebiasaan dari server tidak valid.");
      }

      setHabits((current) =>
        current.map((item) => (item.id === data.id ? data : item)),
      );
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setPendingIds((current) => current.filter((id) => id !== habit.id));
    }
  }

  async function resetToday() {
    const completedHabits = habits.filter((habit) => habit.isCompleted);
    if (completedHabits.length === 0) {
      return;
    }

    setIsResetting(true);
    setError(null);

    try {
      const responses = await Promise.all(
        completedHabits.map((habit) =>
          apiFetch(`/api/habits/${habit.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isCompleted: false }),
          }),
        ),
      );

      if (responses.some((response) => !response.ok)) {
        const latestHabits = await requestHabits();
        setHabits(latestHabits);
        throw new Error("Sebagian perubahan gagal direset. Coba lagi.");
      }

      const updatedHabits: unknown[] = await Promise.all(
        responses.map((response) => response.json()),
      );
      if (!isHabitList(updatedHabits)) {
        throw new Error("Data kebiasaan dari server tidak valid.");
      }

      const updatedById = new Map(
        updatedHabits.map((habit) => [habit.id, habit]),
      );
      setHabits((current) =>
        current.map((habit) => updatedById.get(habit.id) ?? habit),
      );
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setIsResetting(false);
    }
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[#edf4f0] text-[#2b7661]">
            <Sparkles size={19} />
          </span>
          <h2 className="font-semibold text-slate-900">
            Tabungan rasa aman
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Langkah kecil yang kamu pilih untuk hari ini.
          </p>
        </div>
        <button
          type="button"
          onClick={resetToday}
          disabled={
            isLoading ||
            isResetting ||
            pendingIds.length > 0 ||
            completedCount === 0
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={14} />
          Reset Hari Ini
        </button>
      </div>

      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-700">Progres hari ini</span>
          <span className="tabular-nums text-slate-500">
            {completedCount}/{habits.length} selesai
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progres kebiasaan hari ini"
          aria-valuemin={0}
          aria-valuemax={Math.max(habits.length, 1)}
          aria-valuenow={completedCount}
          className="h-2 overflow-hidden rounded-full bg-slate-100"
        >
          <div
            className="h-full rounded-full bg-[#55a184] transition-[width] duration-300"
            style={{
              width:
                habits.length === 0
                  ? "0%"
                  : `${(completedCount / habits.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-3 rounded-lg bg-rose-50 px-3 py-2 text-xs leading-5 text-rose-800"
        >
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
          Memuat kebiasaan...
        </p>
      ) : habits.length === 0 ? (
        <p className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          Belum ada kebiasaan. Jalankan seeding database untuk memuat daftar
          awal.
        </p>
      ) : (
        <div className="space-y-2">
          {habits.map((habit) => {
            const isPending = pendingIds.includes(habit.id) || isResetting;
            return (
              <button
                key={habit.id}
                type="button"
                onClick={() => updateHabit(habit)}
                disabled={isPending}
                aria-pressed={habit.isCompleted}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-3 text-left transition hover:bg-slate-50 disabled:cursor-wait disabled:opacity-60"
              >
                <span
                  aria-hidden="true"
                  className={`flex size-6 shrink-0 items-center justify-center rounded-full border transition ${
                    habit.isCompleted
                      ? "border-[#2b7661] bg-[#2b7661] text-white"
                      : "border-slate-300 text-transparent"
                  }`}
                >
                  <Check size={14} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={`block text-sm font-medium ${
                      habit.isCompleted
                        ? "text-slate-400 line-through"
                        : "text-slate-800"
                    }`}
                  >
                    {habit.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    {habit.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
