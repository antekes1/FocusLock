import { createMMKV } from "react-native-mmkv";

export type BlockedApp = {
  id: string;
  label: string;
  packageName: string;
  color: string;
  isBlocked: boolean;
};

// Tworzone leniwie — dopiero przy pierwszym imporcie wewnątrz komponentu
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
