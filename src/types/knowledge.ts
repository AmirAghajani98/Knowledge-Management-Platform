export type UserRole =
  | "OWNER"
  | "ADMIN"
  | "MANAGER"
  | "EDITOR"
  | "REVIEWER"
  | "VIEWER"
  | "GUEST";

export interface KUser {
  id: string;
  fullName: string;
  avatarUrl?: string;
  role: UserRole;
  department: string;
  email: string;
}

export type DocumentStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";

export interface KDocument {
  id: string;
  title: string;
  excerpt: string;
  spaceId: string;
  spaceName: string;
  status: DocumentStatus;
  tags: string[];
  author: KUser;
  updatedAt: Date;
  viewCount: number;
  isFavorite: boolean;
}

export interface KSpace {
  id: string;
  name: string;
  description: string;
  icon: string;
  documentCount: number;
  memberCount: number;
  color: "ink" | "gold" | "success" | "info" | "warning" | "danger";
  department: string;
}

export interface KActivity {
  id: string;
  actor: KUser;
  action: "CREATED" | "UPDATED" | "COMMENTED" | "PUBLISHED" | "APPROVED";
  documentTitle: string;
  documentId: string;
  createdAt: Date;
}
