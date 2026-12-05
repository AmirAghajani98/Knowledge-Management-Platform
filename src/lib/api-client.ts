"use client";

import type {
  DocumentStatus,
  KActivity,
  KDocument,
  KDocumentSection,
  KMonthlyMetric,
  KNotification,
  KOrgSettings,
  KSpace,
  KUser,
  SpaceIconKey,
  UserRole,
  UserStatus,
} from "@/types/knowledge";

// Session token lives strictly in JS runtime memory (never in localStorage/sessionStorage)
let inMemoryAuthToken: string | null = null;

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

export async function apiFetch<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getAuthToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    cache: "no-store",
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      res.status,
      typeof payload.error === "string"
        ? payload.error
        : "خطا در برقراری ارتباط با سرور",
      typeof payload.code === "string" ? payload.code : undefined
    );
  }

  return payload as T;
}

export interface AuthAccountSummary {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  department: string;
  claimed: boolean;
}

export interface SessionInfoResponse {
  authenticated: boolean;
  user: KUser | null;
  hasEnvAdminPasscode: boolean;
  accounts: AuthAccountSummary[];
}

export interface BootstrapResponse {
  authenticatedUser: KUser | null;
  users: KUser[];
  spaces: KSpace[];
  documents: KDocument[];
  activities: KActivity[];
  notifications: KNotification[];
  orgSettings: KOrgSettings;
  monthlyMetrics: KMonthlyMetric[];
}

export interface DashboardApiResponse {
  kpis: {
    totalSpaceDocs: number;
    totalViews: number;
    activeMembers: number;
    publishedRatio: number;
  };
  recentDocs: KDocument[];
  spaces: KSpace[];
  activities: KActivity[];
  monthlyMetrics: KMonthlyMetric[];
}

export interface SearchApiResponse {
  query: string;
  documents: KDocument[];
  spaces: KSpace[];
}

export interface AnalyticsApiResponse {
  range: 3 | 6 | 8;
  kpis: {
    periodViews: number;
    periodDocs: number;
    avgContributors: number;
    avgReadTime: number;
  };
  chartSeries: KMonthlyMetric[];
  spaceBarData: { id: string; name: string; documents: number; members: number }[];
  statusPieData: { name: string; value: number }[];
  topDocs: KDocument[];
}

export const apiClient = {
  getBootstrap: () => apiFetch<BootstrapResponse>("/api/bootstrap"),

  getDashboard: (status?: string) => {
    const qs = status && status !== "ALL" ? `?status=${encodeURIComponent(status)}` : "";
    return apiFetch<DashboardApiResponse>(`/api/dashboard${qs}`);
  },

  search: (q: string, limit = 8) =>
    apiFetch<SearchApiResponse>(
      `/api/search?q=${encodeURIComponent(q)}&limit=${limit}`
    ),

  getAnalytics: (range: 3 | 6 | 8) =>
    apiFetch<AnalyticsApiResponse>(`/api/analytics?range=${range}`),

  getSession: () => apiFetch<SessionInfoResponse>("/api/auth/session"),

  login: (email: string, password: string) =>
    apiFetch<{ token: string; user: KUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  claimAccount: (email: string, password: string) =>
    apiFetch<{ token: string; user: KUser }>("/api/auth/claim", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    apiFetch<{ ok: boolean }>("/api/auth/session", {
      method: "DELETE",
    }),

  createDocument: (input: {
    title: string;
    excerpt: string;
    spaceId: string;
    status: DocumentStatus;
    tags: string[];
    body: string;
  }) =>
    apiFetch<{ document: KDocument; activity: KActivity; space: KSpace }>(
      "/api/documents",
      {
        method: "POST",
        body: JSON.stringify(input),
      }
    ),

  updateDocument: (
    docId: string,
    patch: {
      title?: string;
      excerpt?: string;
      status?: DocumentStatus;
      tags?: string[];
      sections?: KDocumentSection[];
      changeSummary?: string;
      isFavorite?: boolean;
    }
  ) =>
    apiFetch<{ document: KDocument; activity: KActivity | null }>(
      `/api/documents/${encodeURIComponent(docId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(patch),
      }
    ),

  deleteDocument: (docId: string) =>
    apiFetch<{ ok: boolean; id: string; spaceId: string }>(
      `/api/documents/${encodeURIComponent(docId)}`,
      { method: "DELETE" }
    ),

  duplicateDocument: (docId: string) =>
    apiFetch<{ document: KDocument }>(
      `/api/documents/${encodeURIComponent(docId)}/duplicate`,
      { method: "POST" }
    ),

  recordView: (docId: string) =>
    apiFetch<{ viewCount: number; lastViewedAt: string }>(
      `/api/documents/${encodeURIComponent(docId)}/view`,
      { method: "POST" }
    ),

  addComment: (docId: string, content: string) =>
    apiFetch<{
      document: KDocument;
      activity: KActivity;
      notification: KNotification;
    }>(`/api/documents/${encodeURIComponent(docId)}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    }),

  restoreVersion: (docId: string, versionId: string) =>
    apiFetch<{ document: KDocument }>(
      `/api/documents/${encodeURIComponent(docId)}/versions`,
      {
        method: "POST",
        body: JSON.stringify({ versionId }),
      }
    ),

  clearRecentHistory: () =>
    apiFetch<{ ok: boolean }>("/api/documents/recent", { method: "DELETE" }),

  createSpace: (input: {
    name: string;
    description: string;
    department: string;
    icon: SpaceIconKey;
    color: KSpace["color"];
  }) =>
    apiFetch<{ space: KSpace }>("/api/spaces", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  inviteUser: (input: {
    fullName: string;
    email: string;
    title: string;
    department: string;
    role: UserRole;
  }) =>
    apiFetch<{ user: KUser; notification: KNotification }>("/api/users", {
      method: "POST",
      body: JSON.stringify(input),
    }),

  updateUser: (
    userId: string,
    patch: Partial<{
      role: UserRole;
      status: UserStatus;
      fullName: string;
      title: string;
      department: string;
      email: string;
    }>
  ) =>
    apiFetch<{ user: KUser }>(`/api/users/${encodeURIComponent(userId)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  markNotification: (body: { id?: string; markAll?: boolean }) =>
    apiFetch<{ notifications: KNotification[] }>("/api/notifications", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  updateSettings: (patch: Partial<KOrgSettings>) =>
    apiFetch<{ orgSettings: KOrgSettings }>("/api/settings", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),

  resetDemoData: () =>
    apiFetch<BootstrapResponse & { ok: boolean }>("/api/system/reset", {
      method: "POST",
    }),
};
