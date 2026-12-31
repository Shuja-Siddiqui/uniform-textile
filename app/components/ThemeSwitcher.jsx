"use client";

import { useEffect, useRef, useState } from "react";
import { Palette, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme } from "../context/Theme";
const LIGHT_IDS = new Set(["classic", "ivory", "linen", "frost"]);

export default function ThemeSwitcher({ compact = false }) {
  const { theme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  const lightThemes = themes.filter((t) => LIGHT_IDS.has(t.id));
  const darkThemes = themes.filter((t) => !LIGHT_IDS.has(t.id));

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function ThemeRow({ item }) {
    const active = item.id === theme;
    return (
      <li key={item.id}>
        <button
          type="button"
          role="option"
          aria-selected={active}
          onClick={() => {
            setTheme(item.id);
            setOpen(false);
          }}
          className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition-colors ${
            active ? "bg-primary/10" : "hover:bg-muted"
          }`}
        >
          <span className="flex shrink-0 overflow-hidden border border-border">
            {item.swatch.map((color) => (
              <span
                key={color}
                className="h-6 w-3.5"
                style={{ backgroundColor: color }}
              />
            ))}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-foreground">
              {item.label}
            </span>
            <span className="block truncate text-[11px] text-muted-foreground">
              {item.description}
            </span>
          </span>
          {active && <Check className="size-4 shrink-0 text-primary" />}
        </button>
      </li>
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change theme"
        className="inline-flex cursor-pointer items-center gap-1.5 bg-transparent p-0 text-muted-foreground transition-colors hover:text-foreground"
      >
        <Palette className="size-4 shrink-0" strokeWidth={1.5} />
        {!compact && (
          <span className="hidden text-[11px] font-medium tracking-[0.14em] uppercase sm:inline">
            Theme
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label="Theme options"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 z-60 mt-2 max-h-[70vh] w-[min(18rem,calc(100vw-2rem))] overflow-y-auto overflow-x-hidden border border-border bg-popover text-popover-foreground shadow-2xl"
          >
            <p className="border-b border-border px-3 py-2.5 text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Light
            </p>
            <ul className="py-1">
              {lightThemes.map((item) => (
                <ThemeRow key={item.id} item={item} />
              ))}
            </ul>
            <p className="border-y border-border px-3 py-2.5 text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              Dark
            </p>
            <ul className="py-1">
              {darkThemes.map((item) => (
                <ThemeRow key={item.id} item={item} />
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
