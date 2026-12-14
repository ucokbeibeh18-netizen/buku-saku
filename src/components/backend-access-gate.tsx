"use client";

import { useEffect, useState } from "react";
import { LockKeyhole } from "lucide-react";
import type { FormEvent } from "react";
import {
  apiAuthRequired,
  apiFetch,
  clearApiAccessToken,
  loadApiAccessToken,
  storeApiAccessToken,
} from "@/lib/api-url";

export function BackendAccessGate() {
  const [isRequired] = useState(apiAuthRequired);
  const [accessToken, setAccessToken] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(!apiAuthRequired());
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isRequired) {
      return;
    }

    const storedToken = loadApiAccessToken();
    if (!storedToken) {
      return;
    }

    apiFetch("/api/auth")
      .then((response) => {
        if (response.ok) {
          setIsAuthorized(true);
        } else {
          clearApiAccessToken();
        }
      })
      .catch(() => {
        setError("Backend belum dapat dijangkau. Coba lagi beberapa saat.");
      })
  }, [isRequired]);

  async function submitAccessCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsChecking(true);
    storeApiAccessToken(accessToken.trim());

    try {
      const response = await apiFetch("/api/auth");
      if (!response.ok) {
        clearApiAccessToken();
        setError(
          response.status === 401
            ? "Kode akses tidak cocok."
            : "Backend belum siap. Coba lagi beberapa saat.",
        );
        return;
      }

      setIsAuthorized(true);
    } catch {
      clearApiAccessToken();
      setError("Backend belum dapat dijangkau. Coba lagi beberapa saat.");
    } finally {
      setIsChecking(false);
    }
  }

  if (!isRequired || isAuthorized) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="backend-access-title"
        className="w-full max-w-md rounded-3xl bg-[#fbfcfa] p-6 shadow-2xl sm:p-8"
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-[#e6f0ed] text-[#2b5876]">
          <LockKeyhole size={21} />
        </span>
        <h1
          id="backend-access-title"
          className="mt-5 text-xl font-semibold text-slate-900"
        >
          Hubungkan ruang pribadimu
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Masukkan kode akses backend. Kode disimpan hanya di browser ini dan
          tidak menjadi bagian dari situs publik.
        </p>
        <form onSubmit={submitAccessCode} className="mt-5 space-y-3">
          <label className="block">
            <span className="sr-only">Kode akses backend</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={accessToken}
              onChange={(event) => setAccessToken(event.target.value)}
              placeholder="Kode akses"
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm leading-5 text-rose-700">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={isChecking || accessToken.trim().length === 0}
            className="w-full rounded-xl bg-[#2b5876] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21475f] disabled:cursor-wait disabled:opacity-60"
          >
            {isChecking ? "Memeriksa..." : "Buka ruang aman"}
          </button>
        </form>
      </section>
    </div>
  );
}
