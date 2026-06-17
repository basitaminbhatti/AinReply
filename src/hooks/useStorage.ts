// ============================================================
// AinReply — Chrome Storage Hook
// ============================================================
import { useState, useEffect, useCallback } from 'react';
import { Settings, DEFAULT_SETTINGS } from '../types';
import { loadSettings, saveSettings } from '../utils/storage';

/**
 * Hook for reading and writing AinReply settings from chrome.storage.sync.
 */
export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      setIsLoading(false);
    });

    // Listen for settings changes from other extension pages
    const listener = (changes: { [key: string]: chrome.storage.StorageChange }) => {
      if (changes['ainreply_settings']) {
        setSettings({ ...DEFAULT_SETTINGS, ...changes['ainreply_settings'].newValue });
      }
    };
    chrome.storage.sync.onChanged.addListener(listener);
    return () => chrome.storage.sync.onChanged.removeListener(listener);
  }, []);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    await saveSettings(updates);
    setSettings((prev) => ({ ...prev, ...updates }));
  }, []);

  return { settings, updateSettings, isLoading };
}
