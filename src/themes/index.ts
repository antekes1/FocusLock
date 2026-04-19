// ─────────────────────────────────────────────────────────────
//  FocusLock — Theme barrel export
//  Import everything you need from one place:
//
//    import { useTheme, ThemeProvider, ThemeSelector } from "@/themes";
//    import { themes, themeList, type ThemeKey } from "@/themes";
// ─────────────────────────────────────────────────────────────

export {
    DEFAULT_THEME,
    themeA,
    themeB,
    themeC,
    themeD,
    themeList,
    themes
} from "./themes";
export type { FocusLockTheme, ThemeKey } from "./themes.ts";

export { ThemeProvider, useTheme } from "./ThemeContext";
export type { } from "./ThemeContext";

export { ThemeSelector } from "./ThemeSelector";
