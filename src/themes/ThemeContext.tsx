// ─────────────────────────────────────────────────────────────
//  FocusLock — ThemeContext
//  Provides current theme + switcher to the whole app.
//  Persists selection in AsyncStorage.
//  Injects CSS variables via NativeWind vars() on every render.
// ─────────────────────────────────────────────────────────────

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { vars } from "nativewind";

import {
  type FocusLockTheme,
  type ThemeKey,
  themes,
  DEFAULT_THEME,
} from "./themes";

// ─── Types ───────────────────────────────────────────────────
interface ThemeContextValue {
  theme:     FocusLockTheme;
  themeKey:  ThemeKey;
  setTheme:  (key: ThemeKey) => void;
  cssVars:   Record<string, string>; // injected via style prop
}

// ─── Context ─────────────────────────────────────────────────
const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = "@focuslock/theme";

// ─── CSS vars builder ─────────────────────────────────────────
//  Maps our theme object → NativeWind vars() format
function buildCssVars(t: FocusLockTheme): Record<string, string> {
  const c = t.colors;
  return vars({
    "--color-primary":        c.primary,
    "--color-primary-dark":   c.primaryDark,
    "--color-primary-light":  c.primaryLight,
    "--color-primary-muted":  c.primaryMuted,

    "--color-success":        c.success,
    "--color-success-bg":     c.successBg,
    "--color-error":          c.error,
    "--color-error-bg":       c.errorBg,
    "--color-warning":        c.warning,
    "--color-warning-bg":     c.warningBg,

    "--color-bg":             c.bg,
    "--color-surface":        c.surface,
    "--color-surface-2":      c.surface2,
    "--color-surface-3":      c.surface3,
    "--color-border":         c.border,

    "--color-text":           c.text,
    "--color-text-muted":     c.textMuted,
    "--color-text-faint":     c.textFaint,
  });
}

// ─── Provider ────────────────────────────────────────────────
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeKey, setThemeKey] = useState<ThemeKey>(DEFAULT_THEME);

  // Load persisted theme on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored && stored in themes) {
        setThemeKey(stored as ThemeKey);
      }
    });
  }, []);

  const setTheme = useCallback((key: ThemeKey) => {
    setThemeKey(key);
    AsyncStorage.setItem(STORAGE_KEY, key);
  }, []);

  const theme   = themes[themeKey];
  const cssVars = buildCssVars(theme);

  return (
    <ThemeContext.Provider value={{ theme, themeKey, setTheme, cssVars }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside <ThemeProvider>");
  }
  return ctx;
}

// ─── Convenience re-export ────────────────────────────────────
export type { ThemeKey, FocusLockTheme };
