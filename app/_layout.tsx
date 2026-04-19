import { Stack } from "expo-router";
import { View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "./globals.css";

import { ThemeProvider, useTheme } from "../src/themes/index";

function AppLayout() {
  const { cssVars, theme } = useTheme();

  return (
    <View style={[{ flex: 1, backgroundColor: theme.colors.bg }, cssVars]}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: theme.colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
    </View>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <AppLayout />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}
