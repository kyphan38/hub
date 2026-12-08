import { createThemeStore, parseTheme, THEMES, themeScript, type Theme } from '../shared/theme/theme.ts';

export { parseTheme, THEMES, type Theme };
export const THEME_KEY = 'hub-theme';
export const THEME_SCRIPT = themeScript(THEME_KEY);
export const themeStore = createThemeStore(THEME_KEY);
