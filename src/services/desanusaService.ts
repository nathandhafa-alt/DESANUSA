import { ApiException, apiFetch, apiFetchBlob, ApiResponse, setAuthToken } from "@/lib/api";
import { mapApiRoleToAppRole } from "@/utils/roles";
import type { Role, User } from "@/types";

type ApiRole = string | { name?: string; slug?: string };

export interface AuthUser {
  id: number | string;
  name: string;
  email: string;
  role?: ApiRole;
  phone?: string | null;
  is_active?: boolean;
  must_change_password?: boolean;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
  assignments?: unknown[];
  village_id?: number | string | null;
}

export interface ApiVillage {
  id: number | string;
  code: string;
  name: string;
  district_id?: number | string;
  regency_id?: number | string;
  province_id?: number | string;
  district_name?: string | null;
  regency_name?: string | null;
  province_name?: string | null;
  address?: string | null;
  maps_url?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  population?: number | string | null;
  area?: number | string | null;
  phone?: string | null;
  email?: string | null;
  history?: string | null;
  vision?: string | null;
  mission?: string | string[] | null;
  description?: string | null;
  tagline?: string | null;
  image?: string | null;
  is_active?: boolean | number;
  is_connected?: boolean | number;
}

export interface ApiTourism {
  id: number | string;
  village_id: number | string;
  name: string;
  category_name?: string | null;
  description?: string | null;
  image?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  ticket_price?: number | string | null;
  operational_hours?: string | null;
  access_info?: string | null;
}

export interface ApiPotential {
  id: number | string;
  village_id: number | string;
  village_name?: string | null;
  title: string;
  category: string;
  image?: string | null;
  description?: string | null;
  current_condition?: string | null;
  development_status?: string | null;
  development_needs?: string | null;
  estimated_scale?: string | null;
  location_details?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  status?: string | null;
}

export interface ApiUmkm {
  id: number | string;
  village_id: number | string;
  owner_id?: number | string | null;
  owner_name?: string | null;
  name: string;
  category_name?: string | null;
  description?: string | null;
  image?: string | null;
  address?: string | null;
  latitude?: number | string | null;
  longitude?: number | string | null;
  contact_phone?: string | null;
  contact_whatsapp?: string | null;
}

export interface ApiProduct {
  id: number | string;
  umkm_id: number | string;
  umkm_name?: string | null;
  village_id?: number | string | null;
  name: string;
  description?: string | null;
  price?: number | string | null;
  unit?: string | null;
  availability_status?: string | null;
  image?: string | null;
}

export interface ApiOpportunity {
  id: number | string;
  village_id: number | string;
  title: string;
  image?: string | null;
  category_name?: string | null;
  description?: string | null;
  current_condition?: string | null;
  potential_summary?: string | null;
  needs_summary?: string | null;
  cooperation_scheme?: string | null;
  estimated_cost?: number | string | null;
  status?: string | null;
}

export interface ApiNews {
  id: number | string;
  village_id: number | string;
  title: string;
  category_name?: string | null;
  summary?: string | null;
  content?: string | null;
  author_name?: string | null;
  image?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  featured?: boolean | number;
}

export type ApiSubmissionStatus =
  | "submitted"
  | "under_review"
  | "need_revision"
  | "approved_for_discussion"
  | "in_negotiation"
  | "accepted"
  | "rejected"
  | "withdrawn"
  | "completed";

export interface ApiInvestmentSubmission {
  id: number | string;
  investment_opportunity_id: number | string;
  village_id: number | string;
  proposal_title: string;
  contact_phone: string | null;
  status: ApiSubmissionStatus;
  submitted_at?: string | null;
  opportunity_title?: string | null;
  village_name?: string | null;
  organization_name?: string | null;
  description?: string | null;
  financing_plan?: string | null;
  execution_plan?: string | null;
  support_form?: string | null;
  documents?: ApiProposalDocument[];
  latest_status_note?: string | null;
  opportunity_status?: string | null;
}

export interface ApiProposalDocument {
  id: string;
  file_name: string;
  file_size: number;
}

export type ApiMeetingStatus = "proposed" | "confirmed" | "rescheduled" | "completed" | "cancelled";

export interface ApiPartnershipMeeting {
  id: number | string;
  submission_id: number | string;
  proposal_title: string;
  opportunity_title: string;
  village_name: string;
  organization_name?: string | null;
  contact_phone?: string | null;
  title: string;
  scheduled_at: string;
  location_or_link?: string | null;
  agenda?: string | null;
  status: ApiMeetingStatus;
}

export type ApiProjectStatus = "planning" | "in_progress" | "on_hold" | "completed" | "cancelled";

export interface ApiPartnershipProject {
  id: number | string;
  submission_id: number | string;
  proposal_title: string;
  opportunity_title: string;
  village_name: string;
  organization_name?: string | null;
  contact_phone?: string | null;
  title: string;
  description?: string | null;
  start_date?: string | null;
  target_end_date?: string | null;
  duration_period?: string | null;
  status: ApiProjectStatus;
}

export interface LoginResponseData {
  token: string;
  token_type?: string;
  user: AuthUser;
  roles?: string[] | Array<{ name?: string; slug?: string }>;
  permissions?: string[];
  assignments?: unknown[];
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string | null;
  role: "umkm_owner" | "tourist" | "investor_partner";
  village_id?: number | null;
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

function getLastPage(raw: unknown): number | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const outer = raw as { meta?: { last_page?: unknown }; data?: unknown };
  const inner =
    outer.data && typeof outer.data === "object" && !Array.isArray(outer.data)
      ? (outer.data as { meta?: { last_page?: unknown } })
      : undefined;
  const value = outer.meta?.last_page ?? inner?.meta?.last_page;
  const lastPage = Number(value);
  return Number.isInteger(lastPage) && lastPage > 0 ? lastPage : undefined;
}

function normalizeAuthUser(
  user: AuthUser,
  topRoles?: string[] | Array<{ name?: string; slug?: string }>,
  topPermissions?: string[],
  topAssignments?: unknown[],
): AuthUser {
  const mergedRoles = user.roles ?? topRoles ?? [];
  const rawRole = typeof user.role === "string" ? user.role : (user.role?.name ?? user.role?.slug);
  const mappedRole = mapApiRoleToAppRole(rawRole, mergedRoles);

  return {
    ...user,
    role: mappedRole ?? user.role,
    roles: mergedRoles,
    permissions: user.permissions ?? topPermissions ?? [],
    assignments: user.assignments ?? topAssignments ?? [],
  };
}

export function mapAuthUser(user: AuthUser): User {
  const rawRole = typeof user.role === "string" ? user.role : (user.role?.name ?? user.role?.slug);
  const role = mapApiRoleToAppRole(rawRole, user.roles);
  if (!role) {
    throw new ApiException("Peran akun dari server tidak dikenali.", 502);
  }

  const assignment = user.assignments?.find(
    (item): item is { village_id?: number | string | null } =>
      typeof item === "object" && item !== null && "village_id" in item,
  );
  const villageId = user.village_id ?? assignment?.village_id;

  return {
    id: String(user.id),
    name: user.name,
    email: user.email,
    password: "",
    role,
    phone: user.phone ?? "",
    active: user.is_active ?? true,
    mustChangePassword: user.must_change_password === true,
    ...(villageId === null || villageId === undefined ? {} : { villageId: String(villageId) }),
  };
}

export const authService = {
  async register(payload: RegisterPayload): Promise<LoginResponseData> {
    const res = await apiFetch<ApiResponse<LoginResponseData> | LoginResponseData>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );

    const data = extractItem<LoginResponseData>(res);
    if (!data?.token || !data.user) {
      throw new ApiException("Respons registrasi dari server tidak lengkap.", 502);
    }
    const normalizedUser = normalizeAuthUser(
      data.user,
      data.roles,
      data.permissions,
      data.assignments,
    );
    data.user = normalizedUser;
    setAuthToken(data.token);
    setStoredUser(normalizedUser);
    return data;
  },

  async login(email: string, password: string): Promise<LoginResponseData> {
    const res = await apiFetch<ApiResponse<LoginResponseData> | LoginResponseData>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });

    const data = extractItem<LoginResponseData>(res);
    if (!data?.token || !data.user) {
      throw new ApiException("Respons login dari server tidak lengkap.", 502);
    }
    const normalizedUser = normalizeAuthUser(
      data.user,
      data.roles,
      data.permissions,
      data.assignments,
    );
    data.user = normalizedUser;
    setAuthToken(data.token);
    setStoredUser(normalizedUser);
    return data;
  },

  async me(): Promise<AuthUser> {
    const res = await apiFetch<ApiResponse<MeResponseData | AuthUser> | MeResponseData | AuthUser>(
      "/auth/me",
    );
    const extracted = extractItem<MeResponseData & Partial<AuthUser>>(res);
    const rawUser = extracted?.user ?? (extracted as AuthUser);
    const normalizedUser = normalizeAuthUser(
      rawUser,
      extracted?.roles,
      extracted?.permissions,
      extracted?.assignments,
    );
    if (normalizedUser?.id) {
      setStoredUser(normalizedUser);
    }
    return normalizedUser;
  },

  async changePassword(payload: {
    current_password: string;
    new_password: string;
    new_password_confirmation: string;
  }): Promise<void> {
    const response = await apiFetch<ApiResponse<unknown> | { success: boolean }>("/auth/password", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const result = extractItem<{ success?: boolean }>(response);
    if (!result?.success) {
      throw new ApiException("Kata sandi gagal diubah.", 502);
    }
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
  async getVillages(params?: Record<string, string | number>): Promise<ApiVillage[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const villages: ApiVillage[] = [];
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/villages?${queryParams.toString()}`);
    villages.push(...extractList<ApiVillage>(firstResponse));
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/villages?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        villages.push(...extractList<ApiVillage>(response));
      }
    }

    return villages;
  },

  async getPotentials<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/potentials?${queryParams.toString()}`);
    const potentials = extractList<T>(firstResponse);
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/potentials?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        potentials.push(...extractList<T>(response));
      }
    }

    return potentials;
  },

  async getUmkms<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/umkms?${queryParams.toString()}`);
    const umkms = extractList<T>(firstResponse);
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/umkms?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        umkms.push(...extractList<T>(response));
      }
    }

    return umkms;
  },

  async getProducts<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/products?${queryParams.toString()}`);
    const products = extractList<T>(firstResponse);
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/products?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        products.push(...extractList<T>(response));
      }
    }

    return products;
  },

  async getTourism<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/tourism?${queryParams.toString()}`);
    const destinations = extractList<T>(firstResponse);
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/tourism?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        destinations.push(...extractList<T>(response));
      }
    }

    return destinations;
  },

  async getOpportunities<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const queryParams = new URLSearchParams(
      Object.entries({ per_page: 100, ...params }).map(([key, value]) => [key, String(value)]),
    );
    const firstPage = Number(params?.page ?? 1);
    queryParams.set("page", String(firstPage));
    const firstResponse = await apiFetch<unknown>(`/opportunities?${queryParams.toString()}`);
    const opportunities = extractList<T>(firstResponse);
    const lastPage = getLastPage(firstResponse) ?? firstPage;

    for (let batchStart = firstPage + 1; batchStart <= lastPage; batchStart += 8) {
      const pages = Array.from(
        { length: Math.min(8, lastPage - batchStart + 1) },
        (_, index) => batchStart + index,
      );
      const responses = await Promise.all(
        pages.map((page) => {
          const pageParams = new URLSearchParams(queryParams);
          pageParams.set("page", String(page));
          return apiFetch<unknown>(`/opportunities?${pageParams.toString()}`);
        }),
      );
      for (const response of responses) {
        opportunities.push(...extractList<T>(response));
      }
    }

    return opportunities;
  },

  async getNews<T = Record<string, unknown>>(
    params?: Record<string, string | number>,
  ): Promise<T[]> {
    const query = params
      ? "?" + new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)])).toString()
      : "";
    const res = await apiFetch<unknown>(`/news${query}`);
    return extractList<T>(res);
  },

  async submitInvestmentProposal(
    opportunityId: string,
    payload: {
      proposal_title: string;
      contact_phone: string;
      organization_name?: string;
      description?: string;
      financing_plan?: string;
      execution_plan?: string;
      support_form?: string;
      support_file?: File;
    },
  ): Promise<ApiInvestmentSubmission> {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined) formData.append(key, value);
    });
    const response = await apiFetch<unknown>(
      `/opportunities/${encodeURIComponent(opportunityId)}/submissions`,
      {
        method: "POST",
        body: formData,
      },
    );
    const submission = extractItem<ApiInvestmentSubmission>(response);
    if (submission?.id === undefined || submission?.id === null) {
      throw new ApiException("Respons pengajuan proposal dari server tidak lengkap.", 502);
    }
    return submission;
  },

  async getInvestmentDocument(submissionId: string, documentId: string): Promise<Blob> {
    return apiFetchBlob(
      `/submissions/${encodeURIComponent(submissionId)}/documents/${encodeURIComponent(documentId)}`,
    );
  },

  async getInvestmentSubmissions(): Promise<ApiInvestmentSubmission[]> {
    const response = await apiFetch<unknown>("/submissions");
    return extractList<ApiInvestmentSubmission>(response);
  },

  async reviewInvestmentSubmission(
    id: string,
    status: ApiSubmissionStatus,
    notes?: string,
  ): Promise<ApiInvestmentSubmission> {
    const response = await apiFetch<unknown>(`/submissions/${encodeURIComponent(id)}/review`, {
      method: "POST",
      body: JSON.stringify({ status, ...(notes ? { notes } : {}) }),
    });
    const submission = extractItem<ApiInvestmentSubmission>(response);
    if (submission?.id === undefined || submission?.id === null) {
      throw new ApiException("Respons pembaruan status proposal tidak lengkap.", 502);
    }
    return submission;
  },

  async closeInvestmentOpportunity(submissionId: string): Promise<void> {
    await apiFetch<unknown>(`/submissions/${encodeURIComponent(submissionId)}/close-opportunity`, {
      method: "POST",
    });
  },

  async getPartnershipMeetings(): Promise<ApiPartnershipMeeting[]> {
    return extractList<ApiPartnershipMeeting>(await apiFetch<unknown>("/meetings"));
  },

  async proposePartnershipMeeting(
    submissionId: string,
    payload: {
      title: string;
      scheduled_at: string;
      location_or_link?: string;
      agenda?: string;
    },
  ): Promise<void> {
    await apiFetch<unknown>(`/submissions/${encodeURIComponent(submissionId)}/meetings`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updatePartnershipMeeting(
    meetingId: string,
    payload: {
      status: ApiMeetingStatus;
      scheduled_at?: string;
      location_or_link?: string;
      agenda?: string;
    },
  ): Promise<void> {
    await apiFetch<unknown>(`/meetings/${encodeURIComponent(meetingId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  async getPartnershipProjects(): Promise<ApiPartnershipProject[]> {
    return extractList<ApiPartnershipProject>(await apiFetch<unknown>("/projects"));
  },

  async createPartnershipProject(
    submissionId: string,
    payload: {
      title: string;
      description?: string;
      start_date?: string;
      target_end_date?: string;
      duration_period?: string;
    },
  ): Promise<void> {
    await apiFetch<unknown>(`/submissions/${encodeURIComponent(submissionId)}/projects`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async updatePartnershipProject(
    projectId: string,
    payload: {
      title?: string;
      description?: string | null;
      start_date?: string | null;
      target_end_date?: string | null;
      status?: ApiProjectStatus;
    },
  ): Promise<void> {
    await apiFetch<unknown>(`/projects/${encodeURIComponent(projectId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },
};
