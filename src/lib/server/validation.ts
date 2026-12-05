import { z } from "zod";

export const documentStatusSchema = z.enum([
  "DRAFT",
  "IN_REVIEW",
  "PUBLISHED",
  "ARCHIVED",
]);

export const userRoleSchema = z.enum([
  "OWNER",
  "ADMIN",
  "MANAGER",
  "EDITOR",
  "REVIEWER",
  "VIEWER",
  "GUEST",
]);

export const spaceIconSchema = z.enum([
  "server",
  "users",
  "landmark",
  "factory",
  "megaphone",
  "scale",
  "book",
  "shield",
  "code",
  "briefcase",
]);

export const spaceColorSchema = z.enum([
  "ink",
  "gold",
  "success",
  "info",
  "warning",
  "danger",
]);

export const loginSchema = z.object({
  email: z.string().trim().email("ایمیل سازمانی معتبر نیست."),
  password: z
    .string()
    .min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد.")
    .max(128, "رمز عبور بیش از حد طولانی است."),
});

export const createDocumentSchema = z.object({
  title: z.string().trim().min(3, "عنوان سند باید حداقل ۳ کاراکتر باشد.").max(200),
  excerpt: z.string().trim().max(500).optional().default(""),
  spaceId: z.string().trim().min(1),
  status: documentStatusSchema.default("DRAFT"),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  body: z.string().max(50000).optional().default(""),
});

export const documentSectionSchema = z.object({
  id: z.string().trim().min(1).max(64),
  heading: z.string().trim().min(1).max(200),
  body: z.string().max(25000),
  bullets: z.array(z.string().trim().max(500)).max(30).optional(),
  callout: z.string().trim().max(1000).optional(),
});

export const updateDocumentSchema = z.object({
  title: z.string().trim().min(3).max(200).optional(),
  excerpt: z.string().trim().max(500).optional(),
  status: documentStatusSchema.optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).optional(),
  sections: z.array(documentSectionSchema).min(1).max(30).optional(),
  changeSummary: z.string().trim().max(250).optional(),
  isFavorite: z.boolean().optional(),
});

export const addCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "متن دیدگاه نمی‌تواند خالی باشد.")
    .max(2000, "متن دیدگاه بیش از حد طولانی است."),
});

export const restoreVersionSchema = z.object({
  versionId: z.string().trim().min(1),
});

export const createSpaceSchema = z.object({
  name: z.string().trim().min(2, "نام فضا باید حداقل ۲ کاراکتر باشد.").max(80),
  description: z.string().trim().max(400).optional().default(""),
  department: z.string().trim().max(80).optional().default(""),
  icon: spaceIconSchema.default("book"),
  color: spaceColorSchema.default("ink"),
});

export const inviteUserSchema = z.object({
  fullName: z.string().trim().min(2, "نام کامل الزامی است.").max(100),
  email: z.string().trim().email("ایمیل سازمانی معتبر نیست."),
  title: z.string().trim().max(100).optional().default("کارشناس سازمان"),
  department: z.string().trim().min(1).max(80),
  role: userRoleSchema.default("EDITOR"),
});

export const updateUserSchema = z.object({
  role: userRoleSchema.optional(),
  status: z.enum(["ACTIVE", "INVITED", "INACTIVE"]).optional(),
  fullName: z.string().trim().min(2).max(100).optional(),
  title: z.string().trim().min(1).max(100).optional(),
  department: z.string().trim().min(1).max(80).optional(),
  email: z.string().trim().email().optional(),
});

export const updateSettingsSchema = z.object({
  orgName: z.string().trim().min(2).max(120).optional(),
  orgDomain: z.string().trim().min(2).max(120).optional(),
  orgTagline: z.string().trim().max(240).optional(),
  defaultVisibility: z.enum(["ORG", "TEAM", "PRIVATE"]).optional(),
  requireReviewBeforePublish: z.boolean().optional(),
  ssoEnabled: z.boolean().optional(),
  twoFactorRequired: z.boolean().optional(),
  density: z.enum(["comfortable", "compact"]).optional(),
  emailNotifications: z.boolean().optional(),
  mentionNotifications: z.boolean().optional(),
  weeklyDigest: z.boolean().optional(),
});
