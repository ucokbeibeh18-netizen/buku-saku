"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download, Share } from "lucide-react";

type InstallChoice = {
  outcome: "accepted" | "dismissed";
  platform: string;
};

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<InstallChoice>;
}

function subscribeToNothing() {
  return () => {};
}

function getIsIOS() {
  const userAgent = window.navigator.userAgent;
  return (
    /iphone|ipad|ipod/i.test(userAgent) ||
    (/macintosh/i.test(userAgent) && window.navigator.maxTouchPoints > 1)
  );
}

function getIsInstalled() {
  const navigatorWithStandalone = window.navigator as Navigator & {
    standalone?: boolean;
  };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    navigatorWithStandalone.standalone === true
  );
}

function subscribeToInstallState(onChange: () => void) {
  const standaloneMedia = window.matchMedia("(display-mode: standalone)");
  standaloneMedia.addEventListener("change", onChange);
  window.addEventListener("appinstalled", onChange);

  return () => {
    standaloneMedia.removeEventListener("change", onChange);
    window.removeEventListener("appinstalled", onChange);
  };
}

export function InstallPWAButton({ compact = false }: { compact?: boolean }) {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const isIOS = useSyncExternalStore(
    subscribeToNothing,
    getIsIOS,
    () => false,
  );
  const isInstalled = useSyncExternalStore(
    subscribeToInstallState,
    getIsInstalled,
    () => false,
  );

  useEffect(() => {
    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    }

    function handleInstalled() {
      setInstallPrompt(null);
      setMessage("Aplikasi berhasil dipasang.");
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  async function installApp() {
    if (!installPrompt) {
      return;
    }

    const prompt = installPrompt;
    setInstallPrompt(null);

    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      setMessage(
        choice.outcome === "accepted"
          ? "Aplikasi berhasil dipasang."
          : "Pemasangan dibatalkan. Kamu bisa memasangnya nanti.",
      );
    } catch {
      setMessage("Pemasangan belum berhasil. Coba lagi dari menu browser.");
    }
  }

  if ((!installPrompt && !isIOS && !message) || isInstalled) {
    return null;
  }

  return (
    <div
      className={
        compact
          ? "flex items-center gap-2"
          : "rounded-2xl border border-slate-200 bg-white p-3"
      }
    >
      {installPrompt && (
        <button
          type="button"
          onClick={installApp}
          aria-label="Pasang Aplikasi di HP"
          className={`inline-flex items-center gap-2 rounded-xl bg-[#2b5876] text-sm font-semibold text-white transition hover:bg-[#21475f] ${
            compact ? "px-3 py-2" : "w-full justify-center px-3 py-2.5"
          }`}
        >
          <Download size={16} />
          {compact ? "Pasang" : "Pasang Aplikasi di HP"}
        </button>
      )}

      {isIOS && (
        <details className={compact ? "relative" : "mt-2"}>
          <summary
            className={`flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-[#2b5876] ${
              compact
                ? "rounded-xl border border-slate-200 bg-white px-3 py-2"
                : "rounded-lg px-1 py-2"
            }`}
          >
            <Share size={15} />
            {compact ? "Cara pasang" : "Pasang di iPhone / iPad"}
          </summary>
          <p
            className={`text-xs leading-5 text-slate-600 ${
              compact
                ? "absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
                : "px-1 pb-1"
            }`}
          >
            Di Safari, tap <strong>Share / Bagikan</strong>, lalu pilih{" "}
            <strong>Add to Home Screen / Tambahkan ke Layar Utama</strong>.
          </p>
        </details>
      )}

      {message && (
        <p
          role="status"
          className={`text-xs leading-5 text-slate-600 ${
            compact ? "sr-only" : "mt-2"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
