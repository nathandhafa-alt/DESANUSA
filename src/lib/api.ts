const RAW_BASE_URL =
  import.meta.env.VITE_API_URL || "https://backend-desanusa-production.up.railway.app/api";

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

const TOKEN_STORAGE_KEY = "desanusa_auth_token";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface ApiErrorPayload {
  message?: string;
  errors?: Record<string, string[]>;
}

export class ApiException extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiException";
    this.status = status;
    this.errors = errors;
  }
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiFetch<T>(endpoint: string, init: RequestInit = {}): Promise<T> {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  const isFormData = typeof FormData !== "undefined" && init.body instanceof FormData;
  if (!isFormData && init.body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAuthToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errObj =
      typeof payload === "object" && payload !== null ? (payload as ApiErrorPayload) : undefined;
    const message = errObj?.message || `Request gagal (${response.status} ${response.statusText})`;
    throw new ApiException(message, response.status, errObj?.errors);
  }

  return payload as T;
}

export async function apiFetchBlob(endpoint: string): Promise<Blob> {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const headers = new Headers({ Accept: "application/octet-stream" });
  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${normalizedEndpoint}`, { headers });
  if (!response.ok) {
    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();
    const errObj =
      typeof payload === "object" && payload !== null ? (payload as ApiErrorPayload) : undefined;
    throw new ApiException(
      errObj?.message || `Request gagal (${response.status} ${response.statusText})`,
      response.status,
      errObj?.errors,
    );
  }

  return response.blob();
}
