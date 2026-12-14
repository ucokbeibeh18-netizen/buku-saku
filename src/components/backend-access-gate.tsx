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

type BackendStatus = "checking" | "ready" | "not-configured" | "unavailable";

export function BackendAccessGate() {
  const [isRequired] = useState(apiAuthRequired);
  const [accessToken, setAccessToken] = useState("");
  const [isAuthorized, setIsAuthorized] = useState(!apiAuthRequired());
  const [backendStatus, setBackendStatus] = useState<BackendStatus>(
    apiAuthRequired() ? "checking" : "ready",
  );
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isRequired) {
      return;
    }

    let active = true;
    const storedToken = loadApiAccessToken();

    apiFetch("/api/auth")
      .then((response) => {
        if (!active) {
          return;
        }

        if (response.ok) {
          setIsAuthorized(true);
          setBackendStatus("ready");
        } else if (response.status === 401) {
          if (storedToken) {
            clearApiAccessToken();
          }
          setBackendStatus("ready");
        } else if (response.status === 503) {
          setBackendStatus("not-configured");
        } else {
          setBackendStatus("unavailable");
        }
      })
      .catch(() => {
        if (active) {
          setBackendStatus("unavailable");
        }
      });

    return () => {
      active = false;
    };
  }, [isRequired]);

  async function submitAccessCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsChecking(true);
    storeApiAccessToken(accessToken.trim());

    try {
      const response = await apiFetch("/api/auth");
      if (response.status === 401) {
        clearApiAccessToken();
        setError("Kode akses tidak cocok.");
        return;
      }
      if (response.status === 503) {
        clearApiAccessToken();
        setBackendStatus("not-configured");
        return;
      }
      if (!response.ok) {
        clearApiAccessToken();
        setBackendStatus("unavailable");
        return;
      }

      setIsAuthorized(true);
    } catch {
      clearApiAccessToken();
      setBackendStatus("unavailable");
    } finally {
      setIsChecking(false);
    }
  }

  if (!isRequired || isAuthorized) {
    return null;
  }

  const backendMessage = {
    checking: "Sedang memeriksa layanan API. Tunggu sebentar.",
    ready:
      "Masukkan kode akses backend. Kode disimpan hanya di browser ini dan tidak menjadi bagian dari situs publik.",
    "not-configured":
      "Layanan Render merespons, tetapi API_ACCESS_TOKEN belum disetel. Tambahkan token itu di Environment layanan Render, lalu deploy ulang.",
    unavailable:
      "GitHub Pages hanya menyajikan tampilan. Backend API dan database Render belum dapat dijangkau. Aktifkan Blueprint Render terlebih dahulu.",
  } satisfies Record<BackendStatus, string>;

  const backendTitle = {
    checking: "Menghubungkan backend",
    ready: "Hubungkan ruang pribadimu",
    "not-configured": "Backend belum dikonfigurasi",
    unavailable: "Backend belum terhubung",
  } satisfies Record<BackendStatus, string>;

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
          {backendTitle[backendStatus]}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {backendMessage[backendStatus]}
        </p>

        {backendStatus === "ready" && (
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
        )}

        {(backendStatus === "unavailable" ||
          backendStatus === "not-configured") && (
          <a
            href="https://dashboard.render.com/blueprints"
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex w-full justify-center rounded-xl bg-[#2b5876] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#21475f]"
          >
            Buka Render untuk mengaktifkan backend
          </a>
        )}

        {backendStatus === "checking" && (
          <button
            type="button"
            disabled
            className="mt-5 w-full rounded-xl bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500"
          >
            Memeriksa koneksi...
          </button>
        )}
      </section>
    </div>
  );
}
