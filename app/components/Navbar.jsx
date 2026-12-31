"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AlertDialogDemo } from "../components/CartDialogBox";
import { useCurrency } from "../context/CurrencyExchanger";
import ThemeSwitcher from "./ThemeSwitcher";
import { PAGE_CONTAINER } from "../../lib/layout";
import { clearAdminSession } from "../../lib/auth-session";

export default function Navbar() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { currency, setCurrency } = useCurrency();
  const pathname = usePathname();

  const currencies = ["USD", "EUR", "AUD"];

  const navLinks = [
    { name: "Catalog", href: "/" },
    { name: "Builder", href: "/builders" },
    { name: "Manufacturing", href: "/manufacturing" },
  ];

  const isActiveLink = (href) => {
    if (href === "/") return pathname === "/" || pathname.startsWith("/product");
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  useEffect(() => {
    let cancelled = false;

    async function loadAdminState() {
      try {
        const response = await fetch("/api/auth", { cache: "no-store" });
        if (!cancelled) setIsAdmin(response.ok);
        if (!response.ok) clearAdminSession();
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    }

    loadAdminState();
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  return (
    <header
      className={`relative z-50 bg-background transition-[border-color] duration-300 ${
        scrolled ? "border-b border-border" : "border-b border-transparent"
      }`}
    >
      <div className={`${PAGE_CONTAINER} flex h-16 items-center justify-between gap-3 sm:h-[4.5rem] lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-4`}>
        {/* Brand */}
        <Link href="/" className="min-w-0 flex-1 lg:flex-none lg:justify-self-start">
          <span className="block truncate font-heading text-base font-semibold tracking-tight text-foreground sm:text-xl lg:text-[1.35rem]">
            Uniform Textile
          </span>
        </Link>

        {/* Center links */}
        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => {
            const active = isActiveLink(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`group relative text-[12px] font-medium tracking-[0.18em] uppercase transition-colors ${
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {link.name}
                <span
                  className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-primary transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Utilities */}
        <div className="flex shrink-0 items-center justify-end gap-2 sm:gap-4 lg:gap-5">
          <div className="hidden items-center gap-3 md:flex">
            {currencies.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={currency === code}
                onClick={() => setCurrency(code)}
                className={`cursor-pointer text-[11px] font-medium tracking-[0.12em] transition-colors ${
                  currency === code
                    ? "text-foreground"
                    : "text-muted-foreground/70 hover:text-foreground"
                }`}
              >
                {code}
              </button>
            ))}
          </div>

          <span className="hidden h-3 w-px bg-border md:block" aria-hidden />

          {isAdmin && (
            <Link
              href="/dashbord"
              className="hidden text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase transition hover:text-foreground sm:inline"
            >
              Admin
            </Link>
          )}

          <div className="inline-flex size-10 items-center justify-center">
            <ThemeSwitcher compact />
          </div>
          <AlertDialogDemo variant="nav_var" />

          <button
            type="button"
            className="inline-flex size-11 cursor-pointer items-center justify-center text-foreground lg:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile full panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 top-16 z-40 overflow-y-auto bg-background sm:top-[4.5rem] lg:hidden"
          >
            <motion.nav
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 8, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="flex min-h-full flex-col px-5 py-8 sm:px-6 sm:py-10"
            >
              <div className="flex flex-col gap-6">
                {navLinks.map((link, i) => {
                  const active = isActiveLink(link.href);
                  return (
                    <motion.div
                      key={link.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.05 * i }}
                    >
                      <Link
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`font-heading text-[1.75rem] font-semibold tracking-tight sm:text-3xl ${
                          active ? "text-foreground" : "text-muted-foreground"
                        }`}
                      >
                        {link.name}
                      </Link>
                    </motion.div>
                  );
                })}
                {isAdmin && (
                  <Link
                    href="/dashbord"
                    onClick={() => setMobileMenuOpen(false)}
                    className="font-heading text-2xl text-primary"
                  >
                    Admin
                  </Link>
                )}
              </div>

              <div className="mt-auto border-t border-border pt-8">
                <p className="mb-4 text-[11px] tracking-[0.18em] text-muted-foreground uppercase">
                  Currency
                </p>
                <div className="flex gap-6">
                  {currencies.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setCurrency(code)}
                      className={`min-h-11 cursor-pointer px-1 text-sm font-medium tracking-[0.12em] ${
                        currency === code
                          ? "text-foreground"
                          : "text-muted-foreground"
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
