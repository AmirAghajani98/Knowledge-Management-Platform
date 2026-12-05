export type UserRole =
  | "OWNER"
  | "ADMIN"
  | "MANAGER"
  | "EDITOR"
  | "REVIEWER"
  | "VIEWER"
  | "GUEST";

export type UserStatus = "ACTIVE" | "INVITED" | "INACTIVE";

export interface KUser {
  id: string;
  fullName: string;
  title: string;
  avatarUrl?: string;
  role: UserRole;
  department: string;
  email: string;
  status: UserStatus;
  joinedAt: string;
  documentsCount: number;
}

export type DocumentStatus = "DRAFT" | "IN_REVIEW" | "PUBLISHED" | "ARCHIVED";

export type SpaceIconKey =
  | "server"
  | "users"
  | "landmark"
  | "factory"
  | "megaphone"
  | "scale"
  | "book"
  | "shield"
  | "code"
  | "briefcase";

export interface KDocumentSection {
  id: string;
  heading: string;
  body: string;
  bullets?: string[];
  callout?: string;
}

export interface KDocumentVersion {
  id: string;
  version: string;
  author: KUser;
  summary: string;
  createdAt: string;
  contentSnapshot?: string;
}

export interface KDocumentComment {
  id: string;
  author: KUser;
  content: string;
  createdAt: string;
}

export interface KDocument {
  id: string;
  title: string;
  excerpt: string;
  spaceId: string;
  spaceName: string;
  status: DocumentStatus;
  tags: string[];
  author: KUser;
  updatedAt: string;
  lastViewedAt?: string;
  viewCount: number;
  readTimeMin: number;
  isFavorite: boolean;
  sections: KDocumentSection[];
  keyPoints: string[];
  englishSummary: string;
  versions: KDocumentVersion[];
  comments: KDocumentComment[];
}

export interface KSpace {
  id: string;
  name: string;
  description: string;
  icon: SpaceIconKey;
  documentCount: number;
  memberCount: number;
  color: "ink" | "gold" | "success" | "info" | "warning" | "danger";
  department: string;
  leadName: string;
}

export interface KActivity {
  id: string;
  actor: KUser;
  action: "CREATED" | "UPDATED" | "COMMENTED" | "PUBLISHED" | "APPROVED" | "ARCHIVED";
  documentTitle: string;
  documentId: string;
  createdAt: string;
}

export interface KNotification {
  id: string;
  title: string;
  description: string;
  href: string;
  createdAt: string;
  read: boolean;
  type: "comment" | "approval" | "publish" | "mention";
}

export interface KOrgSettings {
  orgName: string;
  orgDomain: string;
  orgTagline: string;
  defaultVisibility: "ORG" | "TEAM" | "PRIVATE";
  requireReviewBeforePublish: boolean;
  ssoEnabled: boolean;
  twoFactorRequired: boolean;
  density: "comfortable" | "compact";
  emailNotifications: boolean;
  mentionNotifications: boolean;
  weeklyDigest: boolean;
}

export interface KMonthlyMetric {
  month: string;
  views: number;
  docsCreated: number;
  activeContributors: number;
}
