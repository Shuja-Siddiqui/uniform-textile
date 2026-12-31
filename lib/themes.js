/**
 * Platform theme registry.
 * Keep every theme id the client may have seen.
 * Add a theme: 1) register here 2) add [data-theme] block in app/themes.css
 */

export const THEME_STORAGE_KEY = "uniform-theme";

export const themes = {
  classic: {
    id: "classic",
    label: "Classic Navy",
    description: "Original navy + amber · Syne",
    swatch: ["#142b3b", "#fe9a00", "#ffffff"],
  },
  ivory: {
    id: "ivory",
    label: "Ivory Parade",
    description: "Light parchment + ink navy",
    swatch: ["#f7f4ef", "#1e3a5f", "#c4a574"],
  },
  linen: {
    id: "linen",
    label: "Linen Field",
    description: "Soft stone + forest braid",
    swatch: ["#f3f1ec", "#1f3d2b", "#5b7c6a"],
  },
  frost: {
    id: "frost",
    label: "Frost Signal",
    description: "Cool daylight + steel blue",
    swatch: ["#f4f7fb", "#1a4b8c", "#5b8fd4"],
  },
  loom: {
    id: "loom",
    label: "Teal Nocturne",
    description: "Midnight teal + gilt gold",
    swatch: ["#0d2b2e", "#d4af37", "#e8f4f0"],
  },
  crest: {
    id: "crest",
    label: "Dark Luxe",
    description: "Charcoal + burgundy brass",
    swatch: ["#1c1917", "#b08d57", "#fafaf9"],
  },
  harbor: {
    id: "harbor",
    label: "Harbor Blue",
    description: "Deep navy + signal blue",
    swatch: ["#0c1120", "#3a82ff", "#f8fafc"],
  },
  atelier: {
    id: "atelier",
    label: "Atelier Showroom",
    description: "Obsidian + copper · Cormorant",
    swatch: ["#0a0807", "#b98a5e", "#ece5d9"],
  },
  maison: {
    id: "maison",
    label: "Maison Gold",
    description: "Ink + burnished gold · Libre Baskerville",
    swatch: ["#121212", "#d4af37", "#f5f2ed"],
  },
  azure: {
    id: "azure",
    label: "Azure Signal",
    description: "Near-black + sky blue · Outfit",
    swatch: ["#0b0f14", "#3b9eff", "#e8f3ff"],
  },
};

export const DEFAULT_THEME = "classic";

export const themeList = Object.values(themes);

export const themeIds = Object.keys(themes);

export function getTheme(id = DEFAULT_THEME) {
  return themes[id] ?? themes[DEFAULT_THEME];
}

export function isThemeId(id) {
  return Boolean(id && themes[id]);
}
