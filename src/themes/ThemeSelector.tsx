// ─────────────────────────────────────────────────────────────
//  FocusLock — ThemeSelector component
//  Drop-in UI for picking a theme (use in Settings screen).
//  Shows 4 colour pills; selected one has a glowing ring.
// ─────────────────────────────────────────────────────────────

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";

import { useTheme } from "./ThemeContext";
import { themeList, type ThemeKey } from "./themes";

export function ThemeSelector() {
  const { themeKey, setTheme, theme } = useTheme();
  const c = theme.colors;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: c.textMuted }]}>
        APP THEME
      </Text>

      <View style={styles.row}>
        {themeList.map((t) => {
          const active = t.key === themeKey;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTheme(t.key as ThemeKey)}
              style={[
                styles.pill,
                { backgroundColor: t.colors.surface2, borderColor: t.colors.border },
                active && {
                  borderColor: t.colors.primary,
                  shadowColor: t.colors.primary,
                  shadowOpacity: 0.55,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 0 },
                  elevation: 8,
                },
              ]}
              activeOpacity={0.75}
            >
              {/* Colour swatch dot */}
              <View
                style={[
                  styles.dot,
                  { backgroundColor: t.colors.primary },
                  active && {
                    shadowColor: t.colors.primary,
                    shadowOpacity: 0.7,
                    shadowRadius: 6,
                    shadowOffset: { width: 0, height: 0 },
                  },
                ]}
              />

              <View style={styles.pillText}>
                <Text
                  style={[
                    styles.pillName,
                    { color: active ? t.colors.primary : t.colors.text },
                  ]}
                >
                  {t.name}
                </Text>
                <Text style={[styles.pillSub, { color: t.colors.textMuted }]}>
                  {t.preview} {t.accent.split(" / ")[1] ?? t.accent}
                </Text>
              </View>

              {/* Active checkmark */}
              {active && (
                <View
                  style={[
                    styles.check,
                    { backgroundColor: t.colors.primary },
                  ]}
                >
                  <Text style={styles.checkMark}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  row: {
    gap: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    flexShrink: 0,
  },
  pillText: {
    flex: 1,
    gap: 2,
  },
  pillName: {
    fontSize: 14,
    fontWeight: "700",
  },
  pillSub: {
    fontSize: 11,
    fontWeight: "500",
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  checkMark: {
    fontSize: 12,
    fontWeight: "800",
    color: "#000",
  },
});
