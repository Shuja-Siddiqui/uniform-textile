"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  getTheme,
  isThemeId,
  themeList,
} from "../../lib/themes";

const ThemeContext = createContext({
  theme: DEFAULT_THEME,
  themeMeta: getTheme(DEFAULT_THEME),
  themes: themeList,
  setTheme: () => {},
});

function applyTheme(id) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", id);
  const styles = getComputedStyle(document.documentElement);
  const surface = styles.getPropertyValue("--background").trim();
  const text = styles.getPropertyValue("--foreground").trim();
  if (surface) document.body.style.backgroundColor = surface;
  if (text) document.body.style.color = text;
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(DEFAULT_THEME);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const next = isThemeId(saved) ? saved : DEFAULT_THEME;
      setThemeState(next);
      applyTheme(next);
    } catch {
      applyTheme(DEFAULT_THEME);
    }
  }, []);

  const setTheme = useCallback((id) => {
    if (!isThemeId(id)) return;
    setThemeState(id);
    applyTheme(id);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, id);
    } catch {
      /* ignore */
    }
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        themeMeta: getTheme(theme),
        themes: themeList,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
