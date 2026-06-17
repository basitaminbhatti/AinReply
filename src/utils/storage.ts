// ============================================================
// AinReply — Chrome Storage Helpers
// ============================================================
import { Settings, DEFAULT_SETTINGS, ReplyHistoryItem } from '../types';

const SETTINGS_KEY = 'ainreply_settings';
const HISTORY_KEY = 'ainreply_history';

// ---------- Settings ----------

/** Load settings from chrome.storage.sync (with defaults fallback) */
export async function loadSettings(): Promise<Settings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(SETTINGS_KEY, (result) => {
      const stored = result[SETTINGS_KEY] as Partial<Settings> | undefined;
      resolve({ ...DEFAULT_SETTINGS, ...stored });
    });
  });
}

/** Save settings to chrome.storage.sync */
export async function saveSettings(settings: Partial<Settings>): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(SETTINGS_KEY, (result) => {
      const current = (result[SETTINGS_KEY] as Partial<Settings>) || {};
      const merged = { ...DEFAULT_SETTINGS, ...current, ...settings };
      chrome.storage.sync.set({ [SETTINGS_KEY]: merged }, resolve);
    });
  });
}

// ---------- Reply History ----------

/** Load full reply history (stored in local for larger quota) */
export async function loadHistory(): Promise<ReplyHistoryItem[]> {
  return new Promise((resolve) => {
    chrome.storage.local.get(HISTORY_KEY, (result) => {
      resolve((result[HISTORY_KEY] as ReplyHistoryItem[]) || []);
    });
  });
}

/** Add a new item to reply history (prepend; keep last 100) */
export async function addToHistory(item: ReplyHistoryItem): Promise<void> {
  const history = await loadHistory();
  const updated = [item, ...history].slice(0, 100);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: updated }, resolve);
  });
}

/** Toggle the favorited state of a history item */
export async function toggleFavorite(id: string): Promise<void> {
  const history = await loadHistory();
  const updated = history.map((item) =>
    item.id === id ? { ...item, favorited: !item.favorited } : item
  );
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: updated }, resolve);
  });
}

/** Delete a single history item */
export async function deleteHistoryItem(id: string): Promise<void> {
  const history = await loadHistory();
  const updated = history.filter((item) => item.id !== id);
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: updated }, resolve);
  });
}

/** Clear all history */
export async function clearHistory(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [HISTORY_KEY]: [] }, resolve);
  });
}

/** Get only favorited history items */
export async function loadFavorites(): Promise<ReplyHistoryItem[]> {
  const history = await loadHistory();
  return history.filter((item) => item.favorited);
}
