// ─────────────────────────────────────────────────────────────
//  FocusLock — Theme Definitions
//  4 variants: A (Violet) · B (Amber) · C (Cyan) · D (Lime)
//  Used by ThemeContext + NativeWind CSS vars injection
// ─────────────────────────────────────────────────────────────

export type ThemeKey = "a" | "b" | "c" | "d";

export interface FocusLockTheme {
  key: ThemeKey;
  name: string;
  accent: string; // human label
  preview: string; // emoji for UI picker

  colors: {
    // Primary accent
    primary: string;
    primaryDark: string;
    primaryLight: string;
    primaryMuted: string;

    // Semantic
    success: string;
    successBg: string;
    error: string;
    errorBg: string;
    warning: string;
    warningBg: string;

    // Surfaces
    bg: string;
    surface: string;
    surface2: string;
    surface3: string;
    border: string;

    // Text
    text: string;
    textMuted: string;
    textFaint: string;
  };
}

// ─── A · Deep Violet ────────────────────────────────────────
export const themeA: FocusLockTheme = {
  key: "a",
  name: "Violet",
  accent: "Deep Violet / AI Purple",
  preview: "🟣",
  colors: {
    primary: "#A78BFA",
    primaryDark: "#7C3AED",
    primaryLight: "#C4B5FD",
    primaryMuted: "#140D28",

    success: "#34D399",
    successBg: "#052015",
    error: "#F87171",
    errorBg: "#3B1218",
    warning: "#F97316",
    warningBg: "#2D1A08",

    bg: "#08070F",
    surface: "#0E0C1A",
    surface2: "#151222",
    surface3: "#1D1A2E",
    border: "#26223A",

    text: "#EDE9FF",
    textMuted: "#6B6585",
    textFaint: "#2E2A40",
  },
};

// ─── B · Amber Fire ─────────────────────────────────────────
export const themeB: FocusLockTheme = {
  key: "b",
  name: "Amber",
  accent: "Amber / Fire",
  preview: "🟡",
  colors: {
    primary: "#F59E0B",
    primaryDark: "#B45309",
    primaryLight: "#FCD34D",
    primaryMuted: "#1C1506",

    success: "#22C55E",
    successBg: "#0D2818",
    error: "#EF4444",
    errorBg: "#3B1218",
    warning: "#F97316",
    warningBg: "#2D1A08",

    bg: "#0D0C0A",
    surface: "#141210",
    surface2: "#1C1A17",
    surface3: "#26231E",
    border: "#2E2A24",

    text: "#F5F0E8",
    textMuted: "#7A7570",
    textFaint: "#3D3A35",
  },
};

// ─── C · Cyan Tech ──────────────────────────────────────────
export const themeC: FocusLockTheme = {
  key: "c",
  name: "Cyan",
  accent: "Cyan / Electric Teal",
  preview: "🔵",
  colors: {
    primary: "#06B6D4",
    primaryDark: "#0284A8",
    primaryLight: "#67E8F9",
    primaryMuted: "#041620",

    success: "#34D399",
    successBg: "#052015",
    error: "#F87171",
    errorBg: "#3B1218",
    warning: "#F97316",
    warningBg: "#2D1A08",

    bg: "#090C0F",
    surface: "#0F1318",
    surface2: "#161C22",
    surface3: "#1E252E",
    border: "#242D38",

    text: "#E8F0F5",
    textMuted: "#637080",
    textFaint: "#2C3540",
  },
};

// ─── D · Lime Unlock ────────────────────────────────────────
export const themeD: FocusLockTheme = {
  key: "d",
  name: "Lime",
  accent: "Lime / Achievement Green",
  preview: "🟢",
  colors: {
    primary: "#84CC16",
    primaryDark: "#4D7C0F",
    primaryLight: "#BEF264",
    primaryMuted: "#0D1504",

    success: "#86EFAC",
    successBg: "#052010",
    error: "#F87171",
    errorBg: "#3B1218",
    warning: "#F97316",
    warningBg: "#2D1A08",

    bg: "#090B07",
    surface: "#0F1209",
    surface2: "#161A0F",
    surface3: "#1E2416",
    border: "#252E18",

    text: "#ECF0E8",
    textMuted: "#6A7560",
    textFaint: "#2C3520",
  },
};

// ─── Registry ────────────────────────────────────────────────
export const themes: Record<ThemeKey, FocusLockTheme> = {
  a: themeA,
  b: themeB,
  c: themeC,
  d: themeD,
};

export const themeList: FocusLockTheme[] = [themeA, themeB, themeC, themeD];

export const DEFAULT_THEME: ThemeKey = "d";
