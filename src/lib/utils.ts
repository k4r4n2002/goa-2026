import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    beach: "🏖️",
    nightlife: "🎉",
    food: "🍴",
    transport: "🛵",
    stay: "🏠",
    activity: "🎯",
  };
  return icons[type] || "📍";
}

export function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    beach: "Beach",
    nightlife: "Nightlife",
    food: "Food & Drinks",
    transport: "Transport",
    stay: "Accommodation",
    activity: "Activity",
  };
  return labels[type] || type;
}

export function getDayGlowClass(day: number): string {
  const classes: Record<number, string> = {
    1: "glow-day1",
    2: "glow-day2",
    3: "glow-day3",
    4: "glow-day4",
  };
  return classes[day] || "";
}

export function getDayNeonClass(day: number): string {
  const classes: Record<number, string> = {
    1: "neon-day1",
    2: "neon-day2",
    3: "neon-day3",
    4: "neon-day4",
  };
  return classes[day] || "";
}

// Parses "9:30 AM", "5:00 PM", "13:45", etc. into minutes since midnight.
export function parseTimeToMinutes(time: string): number {
  if (!time) return 0;
  const match = time.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return 0;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const period = match[3]?.toUpperCase();
  if (period === "PM" && h !== 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return h * 60 + m;
}
