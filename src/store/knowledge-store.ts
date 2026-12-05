"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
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
} from "@/types/knowledge";
import {
  initialActivities,
  initialDocuments,
  initialNotifications,
  initialOrgSettings,
  initialSpaces,
  initialUsers,
  monthlyMetrics as initialMonthlyMetrics,
} from "@/data/mock-data";
import { SSR_REFERENCE_NOW_MS } from "@/lib/utils";
import {
  apiClient,
  ApiError,
  setAuthToken,
  type AuthAccountSummary,
} from "@/lib/api-client";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "default" | "success" | "danger";
}

interface CreateDocumentInput {
  title: string;
  excerpt: string;
  spaceId: string;
  status: DocumentStatus;
  tags: string[];
  body: string;
}

interface UpdateDocumentInput {
  title: string;
  excerpt: string;
  status: DocumentStatus;
  tags: string[];
  sections: KDocumentSection[];
  changeSummary: string;
}

interface CreateSpaceInput {
  name: string;
  description: string;
  department: string;
  icon: SpaceIconKey;
  color: KSpace["color"];
}

interface InviteUserInput {
  fullName: string;
  email: string;
  title: string;
  department: string;
  role: UserRole;
}

interface KnowledgeState {
  // Server-backed domain state
  users: KUser[];
  spaces: KSpace[];
  documents: KDocument[];
  activities: KActivity[];
  notifications: KNotification[];
  orgSettings: KOrgSettings;
  monthlyMetrics: KMonthlyMetric[];

  // Server sync & Auth state (strictly in memory, never persisted in localStorage)
  isBootstrapping: boolean;
  hasBootstrapped: boolean;
  bootstrapError: string | null;
  authUser: KUser | null;
  authAccounts: AuthAccountSummary[];
  hasEnvAdminPasscode: boolean;
  authModalOpen: boolean;

  // UI & Theme
  theme: "light" | "dark";
  clientNowMs: number;
  commandOpen: boolean;
  createDocOpen: boolean;
  createDocDefaultSpaceId: string | null;
  mobileSidebarOpen: boolean;
  toasts: ToastMessage[];

  // UI Actions
  setTheme: (theme: "light" | "dark") => void;
  toggleTheme: () => void;
  setClientNowMs: (ms: number) => void;
  setCommandOpen: (open: boolean) => void;
  setAuthModalOpen: (open: boolean) => void;
  openCreateDocModal: (spaceId?: string) => void;
  closeCreateDocModal: () => void;
  setMobileSidebarOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;

  // Server Bootstrap & Auth Actions
  bootstrapFromServer: () => Promise<void>;
  refreshAuthAccounts: () => Promise<void>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: KUser } | { ok: false; error: string; code?: string }>;
  claimAccountCredentials: (
    email: string,
    password: string
  ) => Promise<{ ok: true; user: KUser } | { ok: false; error: string }>;
  logoutSession: () => Promise<void>;

  // Server-Backed Document Actions
  createDocument: (input: CreateDocumentInput) => Promise<KDocument | null>;
  updateDocument: (docId: string, input: UpdateDocumentInput) => Promise<boolean>;
  deleteDocument: (docId: string) => Promise<boolean>;
  duplicateDocument: (docId: string) => Promise<KDocument | null>;
  toggleFavorite: (docId: string) => Promise<boolean>;
  setDocumentStatus: (docId: string, status: DocumentStatus) => Promise<boolean>;
  recordDocumentView: (docId: string) => Promise<void>;
  addComment: (docId: string, content: string) => Promise<boolean>;
  restoreVersion: (docId: string, versionId: string) => Promise<boolean>;
  clearRecentHistory: () => Promise<boolean>;

  // Server-Backed Space Actions
  createSpace: (input: CreateSpaceInput) => Promise<KSpace | null>;

  // Server-Backed User & Settings Actions
  inviteUser: (input: InviteUserInput) => Promise<KUser | null>;
  updateUserRole: (userId: string, role: UserRole) => Promise<boolean>;
  toggleUserStatus: (userId: string) => Promise<boolean>;
  updateCurrentUser: (
    patch: Partial<Pick<KUser, "fullName" | "title" | "department" | "email">>
  ) => Promise<boolean>;
  updateOrgSettings: (patch: Partial<KOrgSettings>) => Promise<boolean>;

  // Server-Backed Notifications
  markNotificationRead: (id: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;

  // Server-Backed Reset
  resetDemoData: () => Promise<boolean>;
}

function handleApiFailure(
  err: unknown,
  get: () => KnowledgeState
): void {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      setAuthToken(null);
      get().setAuthModalOpen(true);
      get().pushToast({
        title: "نیاز به ورود به حساب کاربری",
        description: err.message,
      });
      return;
    }
    get().pushToast({
      title: "عملیات انجام نشد",
      description: err.message,
      variant: "danger",
    });
    return;
  }
  get().pushToast({
    title: "خطا در ارتباط با سرور",
    description: "لطفاً دوباره تلاش کنید.",
    variant: "danger",
  });
}

export const useKnowledgeStore = create<KnowledgeState>()(
  persist(
    (set, get) => ({
      users: initialUsers,
      spaces: initialSpaces,
      documents: initialDocuments,
      activities: initialActivities,
      notifications: initialNotifications,
      orgSettings: initialOrgSettings,
      monthlyMetrics: initialMonthlyMetrics,

      isBootstrapping: false,
      hasBootstrapped: false,
      bootstrapError: null,
      authUser: null,
      authAccounts: [],
      hasEnvAdminPasscode: false,
      authModalOpen: false,

      theme: "light",
      clientNowMs: SSR_REFERENCE_NOW_MS,
      commandOpen: false,
      createDocOpen: false,
      createDocDefaultSpaceId: null,
      mobileSidebarOpen: false,
      toasts: [],

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "light" ? "dark" : "light" })),
      setClientNowMs: (ms) => set({ clientNowMs: ms }),
      setCommandOpen: (open) => set({ commandOpen: open }),
      setAuthModalOpen: (open) => {
        set({ authModalOpen: open });
        if (open) {
          void get().refreshAuthAccounts();
        }
      },
      openCreateDocModal: (spaceId) => {
        if (!get().authUser) {
          get().setAuthModalOpen(true);
          get().pushToast({
            title: "برای ایجاد سند ابتدا وارد شوید",
            description: "پس از ورود، سند شما مستقیماً در سرور ذخیره می‌شود.",
          });
          return;
        }
        set({ createDocOpen: true, createDocDefaultSpaceId: spaceId ?? null });
      },
      closeCreateDocModal: () =>
        set({ createDocOpen: false, createDocDefaultSpaceId: null }),
      setMobileSidebarOpen: (open) => set({ mobileSidebarOpen: open }),

      pushToast: (toast) => {
        const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        if (typeof window !== "undefined") {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 3600);
        }
      },
      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      bootstrapFromServer: async () => {
        set({ isBootstrapping: true, bootstrapError: null });
        try {
          const [snap, sessionInfo] = await Promise.all([
            apiClient.getBootstrap(),
            apiClient.getSession(),
          ]);
          set({
            users: snap.users,
            spaces: snap.spaces,
            documents: snap.documents,
            activities: snap.activities,
            notifications: snap.notifications,
            orgSettings: snap.orgSettings,
            monthlyMetrics: snap.monthlyMetrics,
            authUser: sessionInfo.user,
            authAccounts: sessionInfo.accounts,
            hasEnvAdminPasscode: sessionInfo.hasEnvAdminPasscode,
            isBootstrapping: false,
            hasBootstrapped: true,
            bootstrapError: null,
          });
        } catch (err) {
          set({
            isBootstrapping: false,
            bootstrapError:
              err instanceof Error
                ? err.message
                : "خطا در دریافت اطلاعات از سرور",
          });
        }
      },

      refreshAuthAccounts: async () => {
        try {
          const info = await apiClient.getSession();
          set({
            authUser: info.user,
            authAccounts: info.accounts,
            hasEnvAdminPasscode: info.hasEnvAdminPasscode,
          });
        } catch {
          // Non-fatal background refresh
        }
      },

      loginWithCredentials: async (email, password) => {
        try {
          const res = await apiClient.login(email, password);
          setAuthToken(res.token);
          set({ authUser: res.user, authModalOpen: false });
          void get().refreshAuthAccounts();
          return { ok: true, user: res.user };
        } catch (err) {
          if (err instanceof ApiError) {
            return { ok: false, error: err.message, code: err.code };
          }
          return { ok: false, error: "خطا در برقراری ارتباط با سرور" };
        }
      },

      claimAccountCredentials: async (email, password) => {
        try {
          const res = await apiClient.claimAccount(email, password);
          setAuthToken(res.token);
          set({ authUser: res.user, authModalOpen: false });
          void get().bootstrapFromServer();
          return { ok: true, user: res.user };
        } catch (err) {
          if (err instanceof ApiError) {
            return { ok: false, error: err.message };
          }
          return { ok: false, error: "خطا در تنظیم رمز عبور اولیه" };
        }
      },

      logoutSession: async () => {
        try {
          await apiClient.logout();
        } catch {
          // Clear client memory token regardless of server error
        }
        setAuthToken(null);
        set({ authUser: null });
      },

      createDocument: async (input) => {
        try {
          const res = await apiClient.createDocument(input);
          set((s) => ({
            documents: [res.document, ...s.documents],
            spaces: s.spaces.map((sp) =>
              sp.id === res.space.id ? res.space : sp
            ),
            activities: [res.activity, ...s.activities].slice(0, 30),
          }));
          return res.document;
        } catch (err) {
          handleApiFailure(err, get);
          return null;
        }
      },

      updateDocument: async (docId, input) => {
        try {
          const res = await apiClient.updateDocument(docId, input);
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId ? res.document : d
            ),
            activities: res.activity
              ? [res.activity, ...s.activities].slice(0, 30)
              : s.activities,
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      deleteDocument: async (docId) => {
        try {
          const res = await apiClient.deleteDocument(docId);
          set((s) => ({
            documents: s.documents.filter((d) => d.id !== docId),
            spaces: s.spaces.map((sp) =>
              sp.id === res.spaceId
                ? { ...sp, documentCount: Math.max(0, sp.documentCount - 1) }
                : sp
            ),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      duplicateDocument: async (docId) => {
        try {
          const res = await apiClient.duplicateDocument(docId);
          set((s) => ({
            documents: [res.document, ...s.documents],
            spaces: s.spaces.map((sp) =>
              sp.id === res.document.spaceId
                ? { ...sp, documentCount: sp.documentCount + 1 }
                : sp
            ),
          }));
          return res.document;
        } catch (err) {
          handleApiFailure(err, get);
          return null;
        }
      },

      toggleFavorite: async (docId) => {
        const target = get().documents.find((d) => d.id === docId);
        if (!target) return false;
        try {
          const res = await apiClient.updateDocument(docId, {
            isFavorite: !target.isFavorite,
          });
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId ? res.document : d
            ),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      setDocumentStatus: async (docId, status) => {
        try {
          const res = await apiClient.updateDocument(docId, { status });
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId ? res.document : d
            ),
            activities: res.activity
              ? [res.activity, ...s.activities].slice(0, 30)
              : s.activities,
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      recordDocumentView: async (docId) => {
        try {
          const res = await apiClient.recordView(docId);
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId
                ? {
                    ...d,
                    viewCount: res.viewCount,
                    lastViewedAt: res.lastViewedAt,
                  }
                : d
            ),
          }));
        } catch {
          // Non-fatal view counter error
        }
      },

      addComment: async (docId, content) => {
        if (!content.trim()) return false;
        try {
          const res = await apiClient.addComment(docId, content);
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId ? res.document : d
            ),
            activities: [res.activity, ...s.activities].slice(0, 30),
            notifications: [res.notification, ...s.notifications].slice(0, 20),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      restoreVersion: async (docId, versionId) => {
        try {
          const res = await apiClient.restoreVersion(docId, versionId);
          set((s) => ({
            documents: s.documents.map((d) =>
              d.id === docId ? res.document : d
            ),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      clearRecentHistory: async () => {
        try {
          await apiClient.clearRecentHistory();
          set((s) => ({
            documents: s.documents.map((d) => ({
              ...d,
              lastViewedAt: undefined,
            })),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      createSpace: async (input) => {
        try {
          const res = await apiClient.createSpace(input);
          set((s) => ({ spaces: [...s.spaces, res.space] }));
          return res.space;
        } catch (err) {
          handleApiFailure(err, get);
          return null;
        }
      },

      inviteUser: async (input) => {
        try {
          const res = await apiClient.inviteUser(input);
          set((s) => ({
            users: [res.user, ...s.users],
            notifications: [res.notification, ...s.notifications].slice(0, 20),
          }));
          void get().refreshAuthAccounts();
          return res.user;
        } catch (err) {
          handleApiFailure(err, get);
          return null;
        }
      },

      updateUserRole: async (userId, role) => {
        try {
          const res = await apiClient.updateUser(userId, { role });
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? res.user : u)),
            authUser: s.authUser?.id === userId ? res.user : s.authUser,
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      toggleUserStatus: async (userId) => {
        const target = get().users.find((u) => u.id === userId);
        if (!target) return false;
        const nextStatus = target.status === "ACTIVE" ? "INACTIVE" : "ACTIVE";
        try {
          const res = await apiClient.updateUser(userId, { status: nextStatus });
          set((s) => ({
            users: s.users.map((u) => (u.id === userId ? res.user : u)),
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      updateCurrentUser: async (patch) => {
        const activeUser = get().authUser;
        if (!activeUser) {
          get().setAuthModalOpen(true);
          get().pushToast({
            title: "برای ویرایش پروفایل ابتدا وارد شوید",
          });
          return false;
        }
        try {
          const res = await apiClient.updateUser(activeUser.id, patch);
          set((s) => ({
            users: s.users.map((u) => (u.id === activeUser.id ? res.user : u)),
            authUser: res.user,
          }));
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      updateOrgSettings: async (patch) => {
        try {
          const res = await apiClient.updateSettings(patch);
          set({ orgSettings: res.orgSettings });
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },

      markNotificationRead: async (id) => {
        if (!get().authUser) {
          set((s) => ({
            notifications: s.notifications.map((n) =>
              n.id === id ? { ...n, read: true } : n
            ),
          }));
          return;
        }
        try {
          const res = await apiClient.markNotification({ id });
          set({ notifications: res.notifications });
        } catch (err) {
          handleApiFailure(err, get);
        }
      },

      markAllNotificationsRead: async () => {
        try {
          const res = await apiClient.markNotification({ markAll: true });
          set({ notifications: res.notifications });
        } catch (err) {
          handleApiFailure(err, get);
        }
      },

      resetDemoData: async () => {
        try {
          const fresh = await apiClient.resetDemoData();
          set({
            users: fresh.users,
            spaces: fresh.spaces,
            documents: fresh.documents,
            activities: fresh.activities,
            notifications: fresh.notifications,
            orgSettings: fresh.orgSettings,
            monthlyMetrics: fresh.monthlyMetrics,
          });
          return true;
        } catch (err) {
          handleApiFailure(err, get);
          return false;
        }
      },
    }),
    {
      // Only persist non-sensitive UI theme preference in localStorage; all business data lives in db.json
      name: "kasra-ui-theme-v1",
      skipHydration: true,
      partialize: (state) => ({
        theme: state.theme,
      }),
    }
  )
);
