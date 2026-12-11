"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, Wind } from "lucide-react";

const phases = [
  { title: "Tarik Napas Pelan...", seconds: 4, scale: 1.16 },
  { title: "Tahan Sebentar...", seconds: 2, scale: 1.16 },
  { title: "Buang Napas Panjang...", seconds: 6, scale: 0.84 },
] as const;

function playChime(context: AudioContext) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(587.33, now);
  oscillator.frequency.exponentialRampToValueAtTime(440, now + 0.35);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.46);
}

export function BreathingGuide() {
  const [isRunning, setIsRunning] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(phases[0].seconds);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const phase = phases[phaseIndex];

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const timeout = window.setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft((current) => current - 1);
        return;
      }

      const nextPhase = (phaseIndex + 1) % phases.length;
      setPhaseIndex(nextPhase);
      setSecondsLeft(phases[nextPhase].seconds);

      const context = audioContextRef.current;
      if (!isMuted && context?.state === "running") {
        playChime(context);
      }
    }, 1000);

    return () => window.clearTimeout(timeout);
  }, [isMuted, isRunning, phaseIndex, secondsLeft]);

  useEffect(
    () => () => {
      void audioContextRef.current?.close();
    },
    [],
  );

  function enableAudio() {
    if (typeof window.AudioContext === "undefined") {
      setAudioNotice("Audio tidak tersedia di browser ini; panduan napas tetap berjalan.");
      return;
    }

    audioContextRef.current ??= new window.AudioContext();
    void audioContextRef.current.resume().then(
      () => setAudioNotice(null),
      () =>
        setAudioNotice(
          "Suara belum dapat diputar. Periksa izin audio browser atau lanjutkan tanpa suara.",
        ),
    );
  }

  function startTimer() {
    if (!isMuted) {
      enableAudio();
    }
    setPhaseIndex(0);
    setSecondsLeft(phases[0].seconds);
    setIsRunning(true);
  }

  function toggleMute() {
    if (isMuted) {
      enableAudio();
    }
    setIsMuted((muted) => !muted);
  }

  function stopTimer() {
    setIsRunning(false);
    setPhaseIndex(0);
    setSecondsLeft(phases[0].seconds);
  }

  return (
    <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="mb-3 flex size-10 items-center justify-center rounded-xl bg-[#edf4f0] text-[#2b7661]">
            <Wind size={20} />
          </span>
          <h2 className="font-semibold text-slate-900">
            Panduan napas bersama
          </h2>
          <p className="mt-1 text-sm leading-5 text-slate-500">
            Ikuti ritme lembut ini bersama, hanya jika terasa nyaman.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? "Nyalakan suara chime" : "Matikan suara chime"}
          aria-pressed={isMuted}
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50"
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      <div className="mt-5 flex min-h-56 flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#f5f8f5] py-5">
        <div className="relative flex size-36 items-center justify-center">
          <div className="absolute size-36 rounded-full bg-[#dceee5]/70 blur-xl" />
          <div className="absolute size-28 rounded-full border border-[#8cbba7]/40" />
          <div
            aria-hidden="true"
            className="breath-orb relative flex size-24 items-center justify-center rounded-full bg-gradient-to-br from-[#70a88f] to-[#2b7661] shadow-[0_12px_30px_rgba(43,118,97,0.22)]"
            style={{
              transform: `scale(${isRunning ? phase.scale : 0.84})`,
              transitionDuration: `${isRunning ? phase.seconds : 0.5}s`,
            }}
          >
            <span className="size-3 rounded-full bg-white/80 shadow-[0_0_16px_rgba(255,255,255,0.8)]" />
          </div>
        </div>
        <p aria-live="polite" className="mt-4 text-sm font-semibold text-[#335d50]">
          {isRunning ? phase.title : "Siap bernapas bersama?"}
        </p>
        {isRunning && (
          <p className="mt-1 text-xs tabular-nums text-slate-500">
            {secondsLeft} detik · fase {(phaseIndex % phases.length) + 1} dari 3
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">Siklus 4 · 2 · 6 detik</p>
        <button
          type="button"
          onClick={isRunning ? stopTimer : startTimer}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2b5876] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#21475f]"
        >
          {isRunning ? <Pause size={16} /> : <Play size={16} />}
          {isRunning ? "Selesai" : "Mulai"}
        </button>
      </div>
      {audioNotice && (
        <p role="status" className="mt-3 text-xs leading-5 text-amber-800">
          {audioNotice}
        </p>
      )}
    </section>
  );
}
