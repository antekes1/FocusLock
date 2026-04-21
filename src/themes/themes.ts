// ─────────────────────────────────────────────────────────────
//  FocusLock — Theme Definitions
//  4 variants: A (Violet) · B (Amber) · C (Cyan) · D (Lime)
//  Used by ThemeContext + NativeWind CSS vars injection
// ─────────────────────────────────────────────────────────────

export type ThemeKey = "a" | "b" | "c" | "d";

export interface FocusLockTheme {
  key: ThemeKey;
  name: string;
  accent: string;
  preview: string;

  colors: {
    // Primary accent (RGB for Tailwind)
    primary: string;
    primaryDark: string;
    primaryLight: string;
    primaryMuted: string;

    // HEX fallback (React / icons)
    primaryHex: string;
    primaryDarkHex: string;
    primaryLightHex: string;
    primaryMutedHex: string;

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
    // RGB
    primary: "167 139 250",
    primaryDark: "124 58 237",
    primaryLight: "196 181 253",
    primaryMuted: "20 13 40",

    // HEX
    primaryHex: "#A78BFA",
    primaryDarkHex: "#7C3AED",
    primaryLightHex: "#C4B5FD",
    primaryMutedHex: "#140D28",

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
    primary: "245 158 11",
    primaryDark: "180 83 9",
    primaryLight: "252 211 77",
    primaryMuted: "28 21 6",

    primaryHex: "#F59E0B",
    primaryDarkHex: "#B45309",
    primaryLightHex: "#FCD34D",
    primaryMutedHex: "#1C1506",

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
    primary: "6 182 212",
    primaryDark: "2 132 168",
    primaryLight: "103 232 249",
    primaryMuted: "4 22 32",

    primaryHex: "#06B6D4",
    primaryDarkHex: "#0284A8",
    primaryLightHex: "#67E8F9",
    primaryMutedHex: "#041620",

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
    primary: "132 204 22",
    primaryDark: "77 124 15",
    primaryLight: "190 242 100",
    primaryMuted: "13 21 4",

    primaryHex: "#84CC16",
    primaryDarkHex: "#4D7C0F",
    primaryLightHex: "#BEF264",
    primaryMutedHex: "#0D1504",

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
