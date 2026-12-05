import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Deterministic reference timestamp used during SSR & initial hydration so
 * server-rendered and client-hydrated relative times match byte-for-byte.
 */
export const SSR_REFERENCE_NOW_MS = Date.parse("2026-12-04T21:45:00.000Z");

const TEHRAN_TZ = "Asia/Tehran";

/**
 * Formats a number using Persian (Farsi) digits and separators.
 */
export function formatNumberFa(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

/**
 * Formats an ISO timestamp or Date into a clean Persian relative label.
 * Defaults to a deterministic reference timestamp so SSR and initial client
 * hydration always produce identical text.
 */
export function formatRelativeFa(
  dateInput: Date | string,
  referenceNowMs: number = SSR_REFERENCE_NOW_MS
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "نامشخص";

  const diffMs = referenceNowMs - date.getTime();
  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return "همین الان";
  if (diffMin < 60) return `${formatNumberFa(diffMin)} دقیقه پیش`;
  if (diffHour < 24) return `${formatNumberFa(diffHour)} ساعت پیش`;
  if (diffDay < 14) return `${formatNumberFa(diffDay)} روز پیش`;

  return formatAbsoluteFa(date);
}

export function formatAbsoluteFa(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: TEHRAN_TZ,
  }).format(date);
}

export function formatWeekdayDateFa(dateInput: Date | string | number): string {
  const date =
    typeof dateInput === "string" || typeof dateInput === "number"
      ? new Date(dateInput)
      : dateInput;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: TEHRAN_TZ,
  }).format(date);
}

export function getInitialsFa(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ک";
  if (parts.length === 1) return parts[0]!.slice(0, 1);
  return `${parts[0]!.slice(0, 1)}${parts[1]!.slice(0, 1)}`;
}
