import { apiFetch, ApiResponse, setAuthToken } from "@/lib/api";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  is_active?: boolean;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
}

export interface LoginResponseData {
  token: string;
  user: AuthUser;
}

function extractItem<T>(raw: unknown): T {
  if (raw && typeof raw === "object" && "data" in raw) {
    const inner = (raw as { data: unknown }).data;
    if (inner && typeof inner === "object" && "data" in inner && !Array.isArray(inner)) {
      return (inner as { data: T }).data;
    }
    return inner as T;
  }
  return raw as T;
}

function extractList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) {
    return raw as T[];
  }
  if (raw && typeof raw === "object" && "data" in raw) {
    const inner = (raw as { data: unknown }).data;
    if (Array.isArray(inner)) {
      return inner as T[];
    }
    if (inner && typeof inner === "object" && "data" in inner) {
      const paginated = (inner as { data: unknown }).data;
      if (Array.isArray(paginated)) {
        return paginated as T[];
      }
    }
  }
  return [];
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponseData> {
    const res = await apiFetch<ApiResponse<LoginResponseData> | LoginResponseData>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );

    const data = extractItem<LoginResponseData>(res);
    if (data?.token) {
      setAuthToken(data.token);
    }
    return data;
  },

  async me(): Promise<AuthUser> {
    const res = await apiFetch<ApiResponse<AuthUser> | AuthUser>("/auth/me");
    return extractItem<AuthUser>(res);
  },

  async logout(): Promise<void> {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setAuthToken(null);
    }
  },
};

export const desanusaService = {
  async getPotentials<T = Record<string, unknown>>(
    params?: Record<string, string | number>
  ): Promise<T[]> {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()
      : "";
    const res = await apiFetch<unknown>(`/potentials${query}`);
    return extractList<T>(res);
  },

  async getUmkms<T = Record<string, unknown>>(
    params?: Record<string, string | number>
  ): Promise<T[]> {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()
      : "";
    const res = await apiFetch<unknown>(`/umkms${query}`);
    return extractList<T>(res);
  },

  async getTourism<T = Record<string, unknown>>(
    params?: Record<string, string | number>
  ): Promise<T[]> {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()
      : "";
    const res = await apiFetch<unknown>(`/tourism${query}`);
    return extractList<T>(res);
  },

  async getNews<T = Record<string, unknown>>(
    params?: Record<string, string | number>
  ): Promise<T[]> {
    const query = params
      ? "?" +
        new URLSearchParams(
          Object.entries(params).map(([k, v]) => [k, String(v)])
        ).toString()
      : "";
    const res = await apiFetch<unknown>(`/news${query}`);
    return extractList<T>(res);
  },
};