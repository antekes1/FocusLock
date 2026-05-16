import { createMMKV } from "react-native-mmkv";

export type BlockedApp = {
  id: string;
  label: string;
  packageName: string;
  color: string;
  isBlocked: boolean;
};

export const getStorage = () => createMMKV();

export const blockedAppsStorage = {
  save(apps: BlockedApp[]) {
    createMMKV().set("blocked_apps", JSON.stringify(apps));
  },

  load(): BlockedApp[] {
    const raw = createMMKV().getString("blocked_apps");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  clear() {
    createMMKV().delete("blocked_apps");
  },
};

export const storage = {
  set: (key: string, value: any) => getStorage().set(key, value),
  getString: (key: string) => getStorage().getString(key),
  getBoolean: (key: string) => getStorage().getBoolean(key),
  delete: (key: string) => getStorage().delete(key),
};

const PHOTO_KEY_PREFIX = "used_photos_";
const LAST_CLEANUP_KEY = "used_photos_last_cleanup";

const getTodayKey = (): string => {
  const d = new Date();
  return `${PHOTO_KEY_PREFIX}${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

const getTodayDateString = (): string => {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

export const usedPhotosStorage = {
  _wasCleanedToday(): boolean {
    const last = storage.getString(LAST_CLEANUP_KEY);
    return last === getTodayDateString();
  },

  cleanup(): void {
    if (this._wasCleanedToday()) return;

    const todayKey = getTodayKey();
    const allKeysRaw = storage.getString("used_photos_keys");
    const allKeys: string[] = allKeysRaw ? JSON.parse(allKeysRaw) : [];

    const outdated = allKeys.filter((key) => key !== todayKey);
    outdated.forEach((key) => storage.delete(key));

    const remaining = allKeys.filter((key) => key === todayKey);
    storage.set("used_photos_keys", JSON.stringify(remaining));

    storage.set(LAST_CLEANUP_KEY, getTodayDateString());
  },

  _registerTodayKey(): void {
    const todayKey = getTodayKey();
    const allKeysRaw = storage.getString("used_photos_keys");
    const allKeys: string[] = allKeysRaw ? JSON.parse(allKeysRaw) : [];
    if (!allKeys.includes(todayKey)) {
      storage.set("used_photos_keys", JSON.stringify([...allKeys, todayKey]));
    }
  },

  getAll(): string[] {
    const raw = storage.getString(getTodayKey());
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  wasUsedToday(photoId: string): boolean {
    this.cleanup(); // wykona się max raz dziennie
    return this.getAll().includes(photoId);
  },

  markAsUsed(photoId: string): void {
    this._registerTodayKey();
    const current = this.getAll();
    if (!current.includes(photoId)) {
      storage.set(getTodayKey(), JSON.stringify([...current, photoId]));
    }
  },
};
