import {
  Stack,
  useRootNavigationState,
  useRouter,
  useSegments,
} from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { useEffect, useMemo } from "react";
import { View } from "react-native";
import { createMMKV, useMMKVBoolean } from "react-native-mmkv";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { initializeDatabase } from "../src/database/init";
import { ThemeProvider, useTheme } from "../src/themes/index";
import "./globals.css";

function AppLayout() {
  const { cssVars, theme } = useTheme();
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();

  // ← useMemo i useMMKVBoolean na poziomie komponentu, nie w useEffect
  const mmkv = useMemo(() => createMMKV(), []);
  const [hasSeenOnboarding] = useMMKVBoolean("hasSeenOnboarding", mmkv);

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    const inOnboardingGroup = segments[0] === "elements";
    const inBlockedScreen = segments[0] === "blocked"; // ← dodaj to
    const isFinished = hasSeenOnboarding === true;

    // Nie ruszaj nawigacji gdy jesteśmy na ekranie blokady
    if (inBlockedScreen) return; // ← dodaj to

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
