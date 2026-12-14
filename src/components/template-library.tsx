"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenText,
  Copy,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { FormEvent } from "react";
import {
  templateCategories,
  type TemplateCategory,
} from "@/lib/template-validation";
import { ValidationSimulator } from "@/components/validation-simulator";
import { apiFetch } from "@/lib/api-url";

type TemplateItem = {
  id: string;
  category: string;
  situationTitle: string;
  badResponse: string;
  goodResponse: string;
  traumaExplanation: string;
  isCustom: boolean;
};

type TemplateDraft = Omit<TemplateItem, "id" | "isCustom">;

const categoryFilters = ["Semua", ...templateCategories] as const;
type CategoryFilter = (typeof categoryFilters)[number];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTemplateItem(value: unknown): value is TemplateItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.category === "string" &&
    typeof value.situationTitle === "string" &&
    typeof value.badResponse === "string" &&
    typeof value.goodResponse === "string" &&
    typeof value.traumaExplanation === "string" &&
    typeof value.isCustom === "boolean"
  );
}

async function responseError(response: Response) {
  const body: unknown = await response.json();
  return isRecord(body) && typeof body.error === "string"
    ? body.error
    : "Permintaan belum berhasil. Coba lagi.";
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan. Coba lagi.";
}

function TemplateEditor({
  initialTemplate,
  onCancel,
  onSaved,
}: {
  initialTemplate: TemplateItem | null;
  onCancel: () => void;
  onSaved: (template: TemplateItem) => void;
}) {
  const [draft, setDraft] = useState<TemplateDraft>(() => ({
    category: initialTemplate?.category ?? templateCategories[0],
    situationTitle: initialTemplate?.situationTitle ?? "",
    badResponse: initialTemplate?.badResponse ?? "",
    goodResponse: initialTemplate?.goodResponse ?? "",
    traumaExplanation: initialTemplate?.traumaExplanation ?? "",
  }));
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSaving(true);

    try {
      const response = await apiFetch(
        initialTemplate
          ? `/api/templates/${initialTemplate.id}`
          : "/api/templates",
        {
          method: initialTemplate ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        },
      );

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      const data: unknown = await response.json();
      if (!isTemplateItem(data)) {
        throw new Error("Respons template dari server tidak valid.");
      }

      onSaved(data);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsSaving(false);
    }
  }

  function updateField<K extends keyof TemplateDraft>(
    key: K,
    value: TemplateDraft[K],
  ) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-editor-title"
      className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-center sm:p-5"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-[#fbfcfa] p-5 shadow-2xl sm:rounded-3xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#2b7661]">
              Template pribadi
            </p>
            <h2
              id="template-editor-title"
              className="mt-1 text-xl font-semibold text-slate-900"
            >
              {initialTemplate ? "Edit kalimat" : "Tambah kalimat baru"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup form"
            className="flex size-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Kategori
            <select
              value={draft.category}
              onChange={(event) =>
                updateField(
                  "category",
                  event.target.value as TemplateCategory,
                )
              }
              required
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            >
              {templateCategories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Situasi
            <input
              value={draft.situationTitle}
              onChange={(event) =>
                updateField("situationTitle", event.target.value)
              }
              maxLength={160}
              required
              autoFocus
              placeholder="Contoh: Saat ia merasa tidak dipercaya"
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Respons refleks yang ingin dihindari
            <textarea
              value={draft.badResponse}
              onChange={(event) =>
                updateField("badResponse", event.target.value)
              }
              maxLength={2000}
              required
              rows={2}
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Kalimat pengganti yang menenangkan
            <textarea
              value={draft.goodResponse}
              onChange={(event) =>
                updateField("goodResponse", event.target.value)
              }
              maxLength={2000}
              required
              rows={3}
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Mengapa respons refleks bisa terasa menyakitkan?
            <textarea
              value={draft.traumaExplanation}
              onChange={(event) =>
                updateField("traumaExplanation", event.target.value)
              }
              maxLength={2000}
              required
              rows={3}
              className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-800"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#2b5876] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#21475f] disabled:opacity-60"
            >
              {isSaving ? "Menyimpan..." : "Simpan template"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function TemplateLibrary({
  templates: initialTemplates,
}: {
  templates: TemplateItem[];
}) {
  const [templates, setTemplates] = useState(initialTemplates);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryFilter>("Semua");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"dictionary" | "simulator">("dictionary");
  const [editor, setEditor] = useState<TemplateItem | null | undefined>(
    undefined,
  );
  const [toast, setToast] = useState<string | null>(null);
  const [toastIsError, setToastIsError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;

    apiFetch("/api/templates", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(await responseError(response));
        }

        const data: unknown = await response.json();
        if (!Array.isArray(data) || !data.every(isTemplateItem)) {
          throw new Error("Data template dari server tidak valid.");
        }

        if (active) {
          setTemplates(data);
          setLoadError(null);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(getErrorMessage(error));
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

  const filteredTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
    return templates.filter((template) => {
      const matchesCategory =
        category === "Semua" || template.category === category;
      const searchableText = [
        template.situationTitle,
        template.category,
        template.badResponse,
        template.goodResponse,
        template.traumaExplanation,
      ]
        .join(" ")
        .toLocaleLowerCase("id-ID");
      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [category, query, templates]);

  function showToast(message: string, isError = false) {
    setToast(message);
    setToastIsError(isError);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setToast(null), 3000);
  }

  function copyResponse(template: TemplateItem) {
    if (!navigator.clipboard) {
      showToast(
        "Clipboard tidak tersedia. Pilih dan salin kalimat secara manual.",
        true,
      );
      return;
    }

    void navigator.clipboard.writeText(template.goodResponse).then(
      () => showToast("Kalimat berhasil disalin."),
      () =>
        showToast(
          "Tidak dapat menyalin. Coba pilih kalimat secara manual.",
          true,
        ),
    );
  }

  async function deleteTemplate(template: TemplateItem) {
    if (!window.confirm(`Hapus template “${template.situationTitle}”?`)) {
      return;
    }

    setPendingDelete(template.id);
    try {
      const response = await apiFetch(`/api/templates/${template.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(await responseError(response));
      }

      setTemplates((current) =>
        current.filter((item) => item.id !== template.id),
      );
      showToast("Template pribadi dihapus.");
    } catch (requestError) {
      showToast(getErrorMessage(requestError), true);
    } finally {
      setPendingDelete(null);
    }
  }

  function saveTemplate(template: TemplateItem) {
    setTemplates((current) => {
      const exists = current.some((item) => item.id === template.id);
      return exists
        ? current.map((item) => (item.id === template.id ? template : item))
        : [template, ...current];
    });
    setEditor(undefined);
    showToast("Template berhasil disimpan.");
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Mode kamus chat"
          className="inline-flex rounded-xl bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            id="dictionary-tab"
            aria-controls="dictionary-panel"
            aria-selected={view === "dictionary"}
            onClick={() => setView("dictionary")}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
              view === "dictionary"
                ? "bg-white text-[#2b5876] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Kamus Kalimat
          </button>
          <button
            type="button"
            role="tab"
            id="simulator-tab"
            aria-controls="simulator-panel"
            aria-selected={view === "simulator"}
            onClick={() => setView("simulator")}
            className={`rounded-lg px-3 py-2 text-xs font-semibold transition sm:px-4 ${
              view === "simulator"
                ? "bg-white text-[#2b5876] shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Simulator Latihan
          </button>
        </div>

        {view === "dictionary" && (
          <button
            type="button"
            onClick={() => setEditor(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2b5876] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#21475f]"
          >
            <Plus size={16} /> Tambah Kalimat Baru
          </button>
        )}
      </div>

      {view === "simulator" ? (
        <div
          role="tabpanel"
          id="simulator-panel"
          aria-labelledby="simulator-tab"
        >
          <ValidationSimulator />
        </div>
      ) : (
        <div
          role="tabpanel"
          id="dictionary-panel"
          aria-labelledby="dictionary-tab"
        >
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-[#d9e8e2] bg-[#edf4f0] px-4 py-3 text-xs leading-5 text-[#335d50]">
            <BookOpenText size={17} className="shrink-0" />
            <p>
              Skrip adalah contoh, bukan formula atau diagnosis. Sesuaikan
              dengan kebutuhan dan batasan kalian.
            </p>
          </div>

          <label className="relative mb-4 block">
            <Search
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <span className="sr-only">Cari situasi atau kalimat</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari situasi atau isi kalimat..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none placeholder:text-slate-400 focus:border-[#2b7661] focus:ring-2 focus:ring-[#2b7661]/15"
            />
          </label>

          <div
            role="group"
            aria-label="Filter kategori"
            className="mb-6 flex gap-2 overflow-x-auto pb-2"
          >
            {categoryFilters.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setCategory(option)}
                aria-pressed={category === option}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-medium transition ${
                  category === option
                    ? "bg-[#2b5876] text-white"
                    : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          {loadError && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
            >
              {loadError}
            </p>
          )}

          {isLoading ? (
            <p className="rounded-2xl bg-white p-6 text-center text-sm text-slate-500 ring-1 ring-slate-200/80">
              Memuat kamus kalimat...
            </p>
          ) : filteredTemplates.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-600">
              <p>Tidak ada skrip yang cocok dengan pencarian ini.</p>
              {templates.length === 0 && !loadError && (
                <button
                  type="button"
                  onClick={() => setEditor(null)}
                  className="mt-3 font-semibold text-[#2b5876] hover:underline"
                >
                  Buat template pertamamu
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {filteredTemplates.map((template) => (
                <article
                  key={template.id}
                  className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200/80 sm:p-6"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[#edf4f0] px-3 py-1 text-[11px] font-semibold text-[#335d50]">
                      {template.category}
                    </span>
                    {template.isCustom && (
                      <span className="rounded-full bg-[#f0ece4] px-2.5 py-1 text-[10px] font-semibold text-[#80683e]">
                        Skrip pribadi
                      </span>
                    )}
                  </div>
                  <h2 className="font-semibold text-slate-900">
                    {template.situationTitle}
                  </h2>
                  <p className="mt-1 text-[11px] font-medium text-slate-400">
                    Refleks suami · respons yang lebih suportif
                  </p>

                  <div className="mt-4 grid gap-3">
                    <div className="rounded-xl border border-rose-100 bg-[#fff4f2] p-3.5">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#956b64]">
                        Refleks yang perlu dihindari
                      </p>
                      <p className="text-sm leading-6 text-slate-700">
                        “{template.badResponse}”
                      </p>
                      <div className="mt-3 rounded-lg bg-white/80 p-3">
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#956b64]">
                          Mengapa bisa terasa memicu
                        </p>
                        <p className="text-xs leading-5 text-slate-600">
                          {template.traumaExplanation}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-emerald-100 bg-[#edf7f1] p-3.5">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-[#39705d]">
                        Pilihan respons yang lebih aman
                      </p>
                      <p className="text-sm leading-6 text-slate-800">
                        “{template.goodResponse}”
                      </p>
                      <button
                        type="button"
                        onClick={() => copyResponse(template)}
                        className="mt-3 inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-semibold text-[#2b5876] transition hover:bg-white/80"
                      >
                        <Copy size={14} /> Salin ke Clipboard
                      </button>
                    </div>
                  </div>

                  {template.isCustom && (
                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => setEditor(template)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                      >
                        <Pencil size={14} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTemplate(template)}
                        disabled={pendingDelete === template.id}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        {pendingDelete === template.id ? "Menghapus..." : "Hapus"}
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg transition duration-200 lg:bottom-8 ${
          toastIsError ? "bg-rose-800" : "bg-slate-900"
        } ${toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}
      >
        {toast}
      </div>

      {editor !== undefined && (
        <TemplateEditor
          key={editor?.id ?? "new-template"}
          initialTemplate={editor}
          onCancel={() => setEditor(undefined)}
          onSaved={saveTemplate}
        />
      )}
    </div>
  );
}
