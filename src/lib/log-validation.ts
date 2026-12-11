export const triggerSources = [
  "Lingkungan Kerja/OS",
  "Keluarga NPD",
  "Salah Paham Chat",
  "Kelelahan/Burnout",
] as const;

export type TriggerLogInput = {
  date: Date;
  triggerSource: (typeof triggerSources)[number];
  emotionalScale: number;
  durationMinutes: number;
  wifeReaction: string;
  husbandAction: string;
  whatWorked: string;
};

type ValidationResult =
  | { success: true; data: TriggerLogInput }
  | { success: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTriggerSource(
  value: unknown,
): value is TriggerLogInput["triggerSource"] {
  return (
    typeof value === "string" &&
    triggerSources.some((source) => source === value)
  );
}

export function validateTriggerLogInput(value: unknown): ValidationResult {
  if (!isRecord(value)) {
    return { success: false, error: "Data jurnal harus berupa objek." };
  }

  const { date, triggerSource, emotionalScale, durationMinutes } = value;
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { success: false, error: "Tanggal harus diisi dengan format yang valid." };
  }

  const parsedDate = new Date(`${date}T12:00:00.000Z`);
  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return { success: false, error: "Tanggal tidak valid." };
  }

  if (!isTriggerSource(triggerSource)) {
    return { success: false, error: "Pilih sumber pemicu yang valid." };
  }

  if (
    typeof emotionalScale !== "number" ||
    !Number.isInteger(emotionalScale) ||
    emotionalScale < 1 ||
    emotionalScale > 10
  ) {
    return {
      success: false,
      error: "Skala emosi harus berupa angka bulat 1 sampai 10.",
    };
  }

  if (
    typeof durationMinutes !== "number" ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 0 ||
    durationMinutes > 1440
  ) {
    return {
      success: false,
      error: "Durasi harus berupa angka bulat 0 sampai 1440 menit.",
    };
  }

  const textFields = {
    wifeReaction: value.wifeReaction,
    husbandAction: value.husbandAction,
    whatWorked: value.whatWorked,
  };
  const normalizedText = {
    wifeReaction:
      typeof textFields.wifeReaction === "string"
        ? textFields.wifeReaction.trim()
        : "",
    husbandAction:
      typeof textFields.husbandAction === "string"
        ? textFields.husbandAction.trim()
        : "",
    whatWorked:
      typeof textFields.whatWorked === "string"
        ? textFields.whatWorked.trim()
        : "",
  };

  if (
    Object.values(normalizedText).some((text) => text.length === 0) ||
    Object.values(normalizedText).some((text) => text.length > 5000)
  ) {
    return {
      success: false,
      error:
        "Reaksi, tindakan, dan catatan efektif wajib diisi (maksimal 5000 karakter).",
    };
  }

  return {
    success: true,
    data: {
      date: parsedDate,
      triggerSource,
      emotionalScale,
      durationMinutes,
      ...normalizedText,
    },
  };
}
