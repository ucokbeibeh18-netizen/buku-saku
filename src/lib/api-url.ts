import { localApiFetch } from "./local-api";

const isLocalOnly = process.env.NEXT_PUBLIC_LOCAL_ONLY === "true";

export function apiFetch(path: `/api/${string}`, init?: RequestInit) {
  if (isLocalOnly) {
    return localApiFetch(path, init);
  }

  const headers = new Headers(init?.headers);
  return fetch(path, { ...init, headers });
}
