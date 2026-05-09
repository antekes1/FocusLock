import "@/src/utils/midnightReset";
import {
  registerMidnightResetTask,
  runMidnightResetIfNeeded,
  scheduleMidnightNotification,
} from "@/src/utils/midnightReset";
import * as Notifications from "expo-notifications";
import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { useEffect, useMemo } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import { createMMKV, useMMKVBoolean } from "react-native-mmkv";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initializeDatabase } from "../src/database/init";
import { ThemeProvider, useTheme } from "../src/themes/index";
import "./globals.css";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

function AppLayout() {
  const { cssVars, theme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  const mmkv = useMemo(() => createMMKV(), []);
  const [hasSeenOnboarding] = useMMKVBoolean("hasSeenOnboarding", mmkv);

  useEffect(() => {
    const init = async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== "granted") {
        console.warn("[FocusLock] Notification permission denied");
      }

      await registerMidnightResetTask();
      await scheduleMidnightNotification();
      await runMidnightResetIfNeeded();
    };
    init();

    const appStateSub = AppState.addEventListener(
      "change",
      async (state: AppStateStatus) => {
        if (state === "active") await runMidnightResetIfNeeded();
      },
    );

    const notifSub = Notifications.addNotificationReceivedListener(
      async (notification) => {
        if (notification.request.content.data?.type === "midnight_reset") {
          await runMidnightResetIfNeeded();
          await scheduleMidnightNotification();
        }
      },
    );

    return () => {
      appStateSub.remove();
      notifSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    const inOnboardingGroup = segments[0] === "elements";
    const inBlockedScreen = segments[0] === "blocked";
    const isFinished = hasSeenOnboarding === true;

    if (inBlockedScreen) return;

    const navigate = () => {
      if (!isFinished && !inOnboardingGroup) {
        router.replace("/elements/onboarding/Onboarding");
      } else if (isFinished && inOnboardingGroup) {
        router.replace("/(tabs)/");
      }
    };

    const timeoutId = setTimeout(navigate, 1);
    return () => clearTimeout(timeoutId);
  }, [segments, rootNavigationState?.key, hasSeenOnboarding]);

  return (
    <View style={[{ flex: 1, backgroundColor: theme.colors.bg }, cssVars]}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="elements/onboarding/Onboarding" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="focuslock.db" onInit={initializeDatabase}>
      <ThemeProvider>
        <SafeAreaProvider>
          <AppLayout />
        </SafeAreaProvider>
      </ThemeProvider>
    </SQLiteProvider>
  );
}
