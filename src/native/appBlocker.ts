import { NativeModules, Platform } from "react-native";

const { AppBlocker } = NativeModules;

export const appBlockerService = {
  isAvailable: Platform.OS === "android" && !!AppBlocker,

  async isAccessibilityEnabled(): Promise<boolean> {
    if (!AppBlocker) return false;
    return AppBlocker.isAccessibilityEnabled();
  },

  async openAccessibilitySettings(): Promise<void> {
    if (!AppBlocker) return;
    return AppBlocker.openAccessibilitySettings();
  },

  async setBlockedApps(packages: string[]): Promise<void> {
    if (!AppBlocker) return;
    return AppBlocker.setBlockedApps(packages);
  },

  async getBlockedApps(): Promise<string[]> {
    if (!AppBlocker) return [];
    return AppBlocker.getBlockedApps();
  },

  async setBlockingEnabled(enabled: boolean): Promise<void> {
    if (!AppBlocker) return;
    return AppBlocker.setBlockingEnabled(enabled);
  },
};
