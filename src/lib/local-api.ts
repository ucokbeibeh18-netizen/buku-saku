import { defaultChatTemplates, defaultDailyHabits } from "./default-data";
import { triggerSources, validateTriggerLogInput } from "./log-validation";
import {
  templateCategories,
  validateTemplateInput,
} from "./template-validation";

const storageKeys = {
  habits: "ruang-aman:habits:v1",
  logs: "ruang-aman:logs:v1",
  templates: "ruang-aman:templates:v1",
} as const;

type StoredHabit = {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  updatedAt: string;
};

type StoredLog = {
  id: string;
  date: string;
  triggerSource: (typeof triggerSources)[number];
  emotionalScale: number;
  durationMinutes: number;
  wifeReaction: string;
  husbandAction: string;
  whatWorked: string;
  createdAt: string;
};

type StoredTemplate = {
  id: string;
  category: string;
  situationTitle: string;
  badResponse: string;
  goodResponse: string;
  traumaExplanation: string;
  isCustom: boolean;
  createdAt: string;
};

type LocalList<T> = {
  key: string;
  defaults: T[];
  isItem: (value: unknown) => value is T;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStoredHabit(value: unknown): value is StoredHabit {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.isCompleted === "boolean" &&
    typeof value.updatedAt === "string"
  );
}

function isStoredLog(value: unknown): value is StoredLog {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.date === "string" &&
    triggerSources.some((source) => source === value.triggerSource) &&
    typeof value.emotionalScale === "number" &&
    Number.isInteger(value.emotionalScale) &&
    value.emotionalScale >= 1 &&
    value.emotionalScale <= 10 &&
    typeof value.durationMinutes === "number" &&
    Number.isInteger(value.durationMinutes) &&
    value.durationMinutes >= 0 &&
    value.durationMinutes <= 1440 &&
    typeof value.wifeReaction === "string" &&
    typeof value.husbandAction === "string" &&
    typeof value.whatWorked === "string" &&
    typeof value.createdAt === "string"
  );
}

function isStoredTemplate(value: unknown): value is StoredTemplate {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    templateCategories.some((category) => category === value.category) &&
    typeof value.situationTitle === "string" &&
    typeof value.badResponse === "string" &&
    typeof value.goodResponse === "string" &&
    typeof value.traumaExplanation === "string" &&
    typeof value.isCustom === "boolean" &&
    typeof value.createdAt === "string"
  );
}

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function errorResponse(error: string, status: number) {
  return jsonResponse({ error }, status);
}

function getStoredList<T>({ key, defaults, isItem }: LocalList<T>): T[] {
  const storedValue = window.localStorage.getItem(key);
  if (storedValue === null) {
    window.localStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  }

  const parsedValue: unknown = JSON.parse(storedValue);
  if (!Array.isArray(parsedValue) || !parsedValue.every(isItem)) {
    throw new Error(
      "Data lokal tidak valid. Ekspor data yang masih dapat dibuka sebelum menghapus penyimpanan browser.",
    );
  }

  return parsedValue;
}

function saveStoredList<T>(key: string, items: T[]) {
  window.localStorage.setItem(key, JSON.stringify(items));
}

function getDefaultHabits(): StoredHabit[] {
  const updatedAt = new Date().toISOString();
  return defaultDailyHabits.map((habit) => ({
    ...habit,
    isCompleted: false,
    updatedAt,
  }));
}

function getDefaultTemplates(): StoredTemplate[] {
  const createdAt = new Date().toISOString();
  return defaultChatTemplates.map((template) => ({
    ...template,
    isCustom: false,
    createdAt,
  }));
}

async function parseBody(body: BodyInit | null | undefined) {
  if (typeof body !== "string") {
    return {
      error: errorResponse("Body harus berupa JSON yang valid.", 400),
    };
  }

  try {
    return { value: JSON.parse(body) as unknown };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        error: errorResponse("Body harus berupa JSON yang valid.", 400),
      };
    }

    throw error;
  }
}

function decodeId(value: string) {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    if (error instanceof URIError) {
      return null;
    }

    throw error;
  }
}

async function handleHabits(path: string, method: string, init?: RequestInit) {
  const habits = getStoredList<StoredHabit>({
    key: storageKeys.habits,
    defaults: getDefaultHabits(),
    isItem: isStoredHabit,
  });

  if (path === "/api/habits" && method === "GET") {
    return jsonResponse(
      [...habits].sort((left, right) =>
        left.title.localeCompare(right.title, "id"),
      ),
    );
  }

  const match = path.match(/^\/api\/habits\/([^/]+)$/);
  if (!match) {
    return errorResponse("Kebiasaan tidak ditemukan.", 404);
  }
  if (method !== "PATCH") {
    return errorResponse("Metode tidak didukung.", 405);
  }

  const id = decodeId(match[1]);
  const index = habits.findIndex((habit) => habit.id === id);
  if (index < 0) {
    return errorResponse("Kebiasaan tidak ditemukan.", 404);
  }

  const parsedBody = await parseBody(init?.body);
  if (parsedBody.error) {
    return parsedBody.error;
  }

  const body = parsedBody.value;
  if (!isRecord(body) || typeof body.isCompleted !== "boolean") {
    return errorResponse("isCompleted wajib berupa boolean.", 400);
  }

  const updatedHabit = {
    ...habits[index],
    isCompleted: body.isCompleted,
    updatedAt: new Date().toISOString(),
  };
  habits[index] = updatedHabit;
  saveStoredList(storageKeys.habits, habits);
  return jsonResponse(updatedHabit);
}

async function handleLogs(path: string, method: string, init?: RequestInit) {
  const logs = getStoredList<StoredLog>({
    key: storageKeys.logs,
    defaults: [],
    isItem: isStoredLog,
  });

  if (path === "/api/logs" && method === "GET") {
    return jsonResponse(
      [...logs].sort(
        (left, right) =>
          right.date.localeCompare(left.date) ||
          right.createdAt.localeCompare(left.createdAt),
      ),
    );
  }

  if (path === "/api/logs" && method === "POST") {
    const parsedBody = await parseBody(init?.body);
    if (parsedBody.error) {
      return parsedBody.error;
    }

    const validation = validateTriggerLogInput(parsedBody.value);
    if (!validation.success) {
      return errorResponse(validation.error, 400);
    }

    const log: StoredLog = {
      id: crypto.randomUUID(),
      ...validation.data,
      date: validation.data.date.toISOString(),
      createdAt: new Date().toISOString(),
    };
    logs.unshift(log);
    saveStoredList(storageKeys.logs, logs);
    return jsonResponse(log, 201);
  }

  const match = path.match(/^\/api\/logs\/([^/]+)$/);
  if (!match) {
    return errorResponse("Catatan jurnal tidak ditemukan.", 404);
  }
  if (method !== "DELETE") {
    return errorResponse("Metode tidak didukung.", 405);
  }

  const id = decodeId(match[1]);
  const index = logs.findIndex((log) => log.id === id);
  if (index < 0) {
    return errorResponse("Catatan jurnal tidak ditemukan.", 404);
  }

  logs.splice(index, 1);
  saveStoredList(storageKeys.logs, logs);
  return jsonResponse({ deleted: true });
}

async function handleTemplates(
  path: string,
  method: string,
  init?: RequestInit,
) {
  const templates = getStoredList<StoredTemplate>({
    key: storageKeys.templates,
    defaults: getDefaultTemplates(),
    isItem: isStoredTemplate,
  });

  if (path === "/api/templates" && method === "GET") {
    return jsonResponse(templates);
  }

  if (path === "/api/templates" && method === "POST") {
    const parsedBody = await parseBody(init?.body);
    if (parsedBody.error) {
      return parsedBody.error;
    }

    const validation = validateTemplateInput(parsedBody.value);
    if (!validation.success) {
      return errorResponse(validation.error, 400);
    }

    const template: StoredTemplate = {
      id: crypto.randomUUID(),
      ...validation.data,
      isCustom: true,
      createdAt: new Date().toISOString(),
    };
    templates.push(template);
    saveStoredList(storageKeys.templates, templates);
    return jsonResponse(template, 201);
  }

  const match = path.match(/^\/api\/templates\/([^/]+)$/);
  if (!match) {
    return errorResponse("Template tidak ditemukan.", 404);
  }

  const id = decodeId(match[1]);
  const index = templates.findIndex((template) => template.id === id);
  if (index < 0) {
    return errorResponse("Template tidak ditemukan.", 404);
  }
  if (!templates[index].isCustom) {
    return errorResponse("Template bawaan tidak dapat diubah.", 403);
  }

  if (method === "PATCH") {
    const parsedBody = await parseBody(init?.body);
    if (parsedBody.error) {
      return parsedBody.error;
    }

    const validation = validateTemplateInput(parsedBody.value);
    if (!validation.success) {
      return errorResponse(validation.error, 400);
    }

    const updatedTemplate = { ...templates[index], ...validation.data };
    templates[index] = updatedTemplate;
    saveStoredList(storageKeys.templates, templates);
    return jsonResponse(updatedTemplate);
  }

  if (method === "DELETE") {
    templates.splice(index, 1);
    saveStoredList(storageKeys.templates, templates);
    return jsonResponse({ deleted: true });
  }

  return errorResponse("Metode tidak didukung.", 405);
}

export async function localApiFetch(path: string, init?: RequestInit) {
  const normalizedPath = path.split("?")[0];
  const method = (init?.method ?? "GET").toUpperCase();

  if (
    normalizedPath === "/api/habits" ||
    normalizedPath.startsWith("/api/habits/")
  ) {
    return handleHabits(normalizedPath, method, init);
  }
  if (normalizedPath === "/api/logs" || normalizedPath.startsWith("/api/logs/")) {
    return handleLogs(normalizedPath, method, init);
  }
  if (
    normalizedPath === "/api/templates" ||
    normalizedPath.startsWith("/api/templates/")
  ) {
    return handleTemplates(normalizedPath, method, init);
  }

  return errorResponse("Endpoint tidak ditemukan.", 404);
}
