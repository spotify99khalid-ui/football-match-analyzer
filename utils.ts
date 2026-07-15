import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** تنسيق نسبة مئوية إلى رقم صحيح مع علامة % */
export function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

/** تنسيق تاريخ المباراة إلى الصيغة العربية القصيرة */
export function formatMatchDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ar-EG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/** تقريب رقم عشري إلى منزلة واحدة */
export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/** حساب المتوسط الحسابي لمصفوفة أرقام */
export function average(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}
