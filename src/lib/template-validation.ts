export const templateCategories = [
  "Difitnah/Konflik Luar",
  "Salah Validasi Chat",
  "Istri Diam/Menarik Diri",
  "Batasan Anti-Samsak",
] as const;

export type TemplateCategory = (typeof templateCategories)[number];

export type TemplateInput = {
  category: TemplateCategory;
  situationTitle: string;
  badResponse: string;
  goodResponse: string;
  traumaExplanation: string;
};

type ValidationResult =
  | { success: true; data: TemplateInput }
  | { success: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTemplateCategory(value: unknown): value is TemplateCategory {
  return (
    typeof value === "string" &&
    templateCategories.some((category) => category === value)
  );
}

export function validateTemplateInput(value: unknown): ValidationResult {
  if (!isRecord(value)) {
    return { success: false, error: "Data template harus berupa objek." };
  }

  if (!isTemplateCategory(value.category)) {
    return { success: false, error: "Pilih kategori template yang valid." };
  }

  const situationTitle =
    typeof value.situationTitle === "string" ? value.situationTitle.trim() : "";
  const badResponse =
    typeof value.badResponse === "string" ? value.badResponse.trim() : "";
  const goodResponse =
    typeof value.goodResponse === "string" ? value.goodResponse.trim() : "";
  const traumaExplanation =
    typeof value.traumaExplanation === "string"
      ? value.traumaExplanation.trim()
      : "";

  if (!situationTitle || !badResponse || !goodResponse || !traumaExplanation) {
    return {
      success: false,
      error: "Situasi dan semua bagian kalimat wajib diisi.",
    };
  }

  if (situationTitle.length > 160) {
    return {
      success: false,
      error: "Judul situasi maksimal 160 karakter.",
    };
  }

  if (
    badResponse.length > 2000 ||
    goodResponse.length > 2000 ||
    traumaExplanation.length > 2000
  ) {
    return {
      success: false,
      error: "Setiap kalimat dan penjelasan maksimal 2000 karakter.",
    };
  }

  return {
    success: true,
    data: {
      category: value.category,
      situationTitle,
      badResponse,
      goodResponse,
      traumaExplanation,
    },
  };
}
