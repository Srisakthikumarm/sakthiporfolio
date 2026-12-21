"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "sakthi_holiday_mode";
const EVENT_NAME = "sakthi-holiday-change";

export function getHolidayMode(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "0" || saved === "false") return false;
    if (saved === "1" || saved === "true") return true;
  } catch {
    // ignore storage errors
  }
  return true; // Holiday Christmas Edition active by default
}

export function setHolidayMode(next: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? "1" : "0");
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
}

function subscribeHoliday(callback: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(EVENT_NAME, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT_NAME, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useHolidayMode(): [boolean, (next: boolean) => void] {
  const holiday = useSyncExternalStore(
    subscribeHoliday,
    getHolidayMode,
    () => true
  );
  return [holiday, setHolidayMode];
}
