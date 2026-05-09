// src/utils/midnightReset.ts
import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";
import { appBlockerService } from "../native/appBlocker";
import { blockedAppsStorage, storage } from "./storage";

export const MIDNIGHT_RESET_TASK = "FOCUSLOCK_MIDNIGHT_RESET";

export async function runMidnightResetIfNeeded() {
  const lastReset = storage.getString("last_reset_date");
  const today = new Date().toDateString();
  if (lastReset === today) return;

  const apps = blockedAppsStorage.load().map((app) => ({
    ...app,
    isBlocked: true,
  }));
  blockedAppsStorage.save(apps);

  const blockedPackages = apps
    .filter((a) => a.isBlocked)
    .map((a) => a.packageName);

  await appBlockerService.setBlockedApps(blockedPackages);
  await appBlockerService.setBlockingEnabled(true);

  storage.set("last_reset_date", today);
  console.log("[FocusLock] Midnight reset executed:", today);
}

// ─── Background Task (fallback) ──────────────────────────────────────────────

TaskManager.defineTask(MIDNIGHT_RESET_TASK, async () => {
  try {
    await runMidnightResetIfNeeded();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

export async function registerMidnightResetTask() {
  const status = await BackgroundTask.getStatusAsync();
  if (status === BackgroundTask.BackgroundTaskStatus.Restricted) {
    console.warn("[FocusLock] Background tasks restricted on this device");
    return;
  }

  await BackgroundTask.registerTaskAsync(MIDNIGHT_RESET_TASK, {
    minimumInterval: 60, // ← zmień na 15 * 60 przed produkcją
  });
}

// ─── Notyfikacja o północy (główny mechanizm) ────────────────────────────────

export async function scheduleMidnightNotification() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const alreadyScheduled = scheduled.some(
    (n) => n.content.data?.type === "midnight_reset",
  );

  if (alreadyScheduled) {
    console.log(
      "[FocusLock] Midnight notification already scheduled, skipping",
    );
    return;
  }

  await Notifications.cancelAllScheduledNotificationsAsync();

  const midnight = new Date();
  midnight.setDate(midnight.getDate() + 1);
  midnight.setHours(0, 0, 1, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: "FocusLock",
      body: "Daily reset",
      data: { type: "midnight_reset" },
      sound: false,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: midnight,
    },
  });

  console.log("[FocusLock] Midnight notification scheduled for:", midnight);
}
