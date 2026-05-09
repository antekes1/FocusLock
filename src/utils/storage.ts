import { createMMKV } from "react-native-mmkv";

export type BlockedApp = {
  id: string;
  label: string;
  packageName: string;
  color: string;
  isBlocked: boolean;
};

const mmkv = createMMKV();

export const getStorage = () => mmkv;

export const blockedAppsStorage = {
  save(apps: BlockedApp[]) {
    mmkv.set("blocked_apps", JSON.stringify(apps));
  },

  load(): BlockedApp[] {
    const raw = mmkv.getString("blocked_apps");
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  },

  clear() {
    mmkv.delete("blocked_apps");
  },
};

export const storage = {
  set: (key: string, value: any) => mmkv.set(key, value),
  getString: (key: string) => mmkv.getString(key),
  getBoolean: (key: string) => mmkv.getBoolean(key),
  delete: (key: string) =>
    (mmkv as any).remove?.(key) ?? (mmkv as any).delete?.(key),
};
