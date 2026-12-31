"use client";

import { LogOut, Ribbon } from "lucide-react";
import { useRouter } from "next/navigation";
import ThemeSwitcher from "./ThemeSwitcher";
import { Button } from "@/components/ui/button";
import { clearAdminSession } from "../../lib/auth-session";

export default function Adminnav() {
  const router = useRouter();
  async function Logout() {
    try {
      await fetch("/api/auth", { method: "DELETE" });
    } catch (error) {
      console.error("Logout error:", error);
    }
    clearAdminSession();
    router.push("/03034367866");
  }

  return (
    <nav className="sticky top-0 z-40 flex w-full items-center justify-between gap-3 border-b border-border bg-background/90 px-4 py-3 backdrop-blur-xl sm:px-6 sm:py-3.5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Ribbon className="size-5" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate font-heading text-base font-semibold text-foreground">
            Admin console
          </h1>
          <p className="truncate text-xs text-muted-foreground">Uniform Textile Industry</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ThemeSwitcher />
        <Button
          type="button"
          variant="outline"
          onClick={() => Logout()}
          className="gap-1.5 rounded-full px-3 sm:px-4"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Logout</span>
          <span className="sr-only sm:hidden">Logout</span>
        </Button>
      </div>
    </nav>
  );
}
