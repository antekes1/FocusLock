import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { View } from "react-native";
import { useMMKVBoolean } from "react-native-mmkv";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { storage } from "../src/utils/storage";
import "./globals.css";

import { useEffect } from "react";
import { ThemeProvider, useTheme } from "../src/themes/index";

import { SQLiteProvider } from "expo-sqlite";
import { initializeDatabase } from "../src/database/init";

function AppLayout() {
  const { cssVars, theme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();
  const [hasSeenOnboarding] = useMMKVBoolean("hasSeenOnboarding", storage);

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    const inOnboardingGroup = segments.join("/").includes("onboarding");

    const isFinished = hasSeenOnboarding === true;

    const navigate = () => {
      if (!isFinished && !inOnboardingGroup) {
        router.replace("/elements/onboarding/Onboarding");
      } else if (isFinished && inOnboardingGroup) {
        router.replace("/(tabs)/");
      }
    };

    const timeoutId = setTimeout(navigate, 1);
    return () => clearTimeout(timeoutId);
  }, [segments, rootNavigationState?.key, hasSeenOnboarding]); // Dodane hasSeenOnboarding do zależności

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
