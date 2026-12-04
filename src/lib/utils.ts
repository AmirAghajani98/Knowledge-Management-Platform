import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Formats a number using Persian (Farsi) digits and separators.
 */
export function formatNumberFa(value: number): string {
  return new Intl.NumberFormat("fa-IR").format(value);
}

/**
 * Formats a date into a relative Persian string (e.g. "۳ روز پیش").
 * Falls back to an absolute Persian calendar date for older items.
 */
export function formatRelativeFa(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / (1000 * 60));
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  if (diffMin < 1) return "همین الان";
  if (diffMin < 60) return `${formatNumberFa(diffMin)} دقیقه پیش`;
  if (diffHour < 24) return `${formatNumberFa(diffHour)} ساعت پیش`;
  if (diffDay < 7) return `${formatNumberFa(diffDay)} روز پیش`;

  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}
