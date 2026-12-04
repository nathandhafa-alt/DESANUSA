import { apiFetch, ApiResponse, setAuthToken } from "@/lib/api";
import { mapApiRoleToAppRole } from "@/utils/roles";
import type { Role } from "@/types";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role?: Role;
  phone?: string | null;
  is_active?: boolean;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
  assignments?: unknown[];
}

export interface LoginResponseData {
  token: string;
  token_type?: string;
  user: AuthUser;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
  assignments?: unknown[];
}

interface MeResponseData {
  user?: AuthUser;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
  assignments?: unknown[];
}

const AUTH_USER_STORAGE_KEY = "desanusa_auth_user";

export function setStoredUser(user: AuthUser | null): void {
  if (typeof window === "undefined") return;
  if (user) {
    window.localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent("desanusa:auth-changed", { detail: user }));
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(AUTH_USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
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

function normalizeAuthUser(
  user: AuthUser,
  topRoles?: string[] | Array<{ name?: string; slug?: string }>,
  topPermissions?: string[],
  topAssignments?: unknown[]
): AuthUser {
  const mergedRoles = user.roles ?? topRoles ?? [];
  const mappedRole = mapApiRoleToAppRole(user.role, mergedRoles);

  return {
    ...user,
    role: mappedRole ?? user.role,
    roles: mergedRoles,
    permissions: user.permissions ?? topPermissions ?? [],
    assignments: user.assignments ?? topAssignments ?? [],
  };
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
    if (data?.user) {
      const normalizedUser = normalizeAuthUser(
        data.user,
        data.roles,
        data.permissions,
        data.assignments
      );
      data.user = normalizedUser;
      setStoredUser(normalizedUser);
    }
    return data;
  },

  async me(): Promise<AuthUser> {
    const res = await apiFetch<ApiResponse<MeResponseData | AuthUser> | MeResponseData | AuthUser>(
      "/auth/me"
    );
    const extracted = extractItem<MeResponseData & Partial<AuthUser>>(res);
    const rawUser = extracted?.user ?? (extracted as AuthUser);
    const normalizedUser = normalizeAuthUser(
      rawUser,
      extracted?.roles,
      extracted?.permissions,
      extracted?.assignments
    );
    if (normalizedUser?.id) {
      setStoredUser(normalizedUser);
    }
    return normalizedUser;
  },

  async logout(): Promise<void> {
    try {
      await apiFetch("/auth/logout", { method: "POST" });
    } finally {
      setAuthToken(null);
      setStoredUser(null);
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