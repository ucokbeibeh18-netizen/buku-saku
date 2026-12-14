const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
const accessTokenStorageKey = "ruang-aman-api-access-token";

export function apiUrl(path: `/api/${string}`) {
  return apiBaseUrl ? `${apiBaseUrl}${path}` : path;
}

export function apiFetch(path: `/api/${string}`, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  const accessToken =
    typeof window === "undefined"
      ? null
      : window.localStorage.getItem(accessTokenStorageKey);

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return fetch(apiUrl(path), { ...init, headers });
}

export function storeApiAccessToken(accessToken: string) {
  window.localStorage.setItem(accessTokenStorageKey, accessToken);
}

export function loadApiAccessToken() {
  return window.localStorage.getItem(accessTokenStorageKey);
}

export function clearApiAccessToken() {
  window.localStorage.removeItem(accessTokenStorageKey);
}

export function apiAuthRequired() {
  return process.env.NEXT_PUBLIC_REQUIRE_API_AUTH === "true";
}
