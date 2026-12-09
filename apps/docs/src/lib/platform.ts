import { useSyncExternalStore } from "react";

const RECENT_STORAGE_KEY = "palm-ui-recent-docs";
const MAX_RECENT_DOCS = 5;

export interface RecentDocEntry {
  url: string;
  title: string;
  locale: "zh" | "en";
  visitedAt: number;
}

let memoryRecentDocs: RecentDocEntry[] | null = null;

function readRecentDocs(): RecentDocEntry[] {
  if (memoryRecentDocs) return memoryRecentDocs;
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    memoryRecentDocs = parsed.filter(
      (item): item is RecentDocEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as RecentDocEntry).url === "string" &&
        typeof (item as RecentDocEntry).title === "string"
    );
    return memoryRecentDocs;
  } catch {
    return [];
  }
}

export function recordRecentDoc(entry: Omit<RecentDocEntry, "visitedAt">) {
  if (typeof window === "undefined") return;
  const current = readRecentDocs().filter((item) => item.url !== entry.url);
  const next: RecentDocEntry[] = [{ ...entry, visitedAt: Date.now() }, ...current].slice(
    0,
    MAX_RECENT_DOCS
  );
  memoryRecentDocs = next;
  try {
    window.sessionStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // sessionStorage unavailable
  }
}

export function getRecentDocs(locale: "zh" | "en"): RecentDocEntry[] {
  return readRecentDocs().filter((item) => item.locale === locale);
}

const subscribeNoop = () => () => {};

function getClientIsMac(): boolean {
  if (typeof navigator === "undefined") return true;
  const uaDataPlatform = (navigator as Navigator & { userAgentData?: { platform?: string } })
    .userAgentData?.platform;
  const platform = uaDataPlatform ?? navigator.platform ?? navigator.userAgent ?? "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * SSR-safe hook that resolves whether the user is on Apple platforms.
 * Defaults to Mac ("⌘") on SSR and updates cleanly on hydration on Windows/Linux.
 */
export function useIsMac(): boolean {
  return useSyncExternalStore(subscribeNoop, getClientIsMac, () => true);
}

export function formatModKey(isMac: boolean, key: string): string {
  return isMac ? `⌘${key}` : `Ctrl+${key}`;
}
