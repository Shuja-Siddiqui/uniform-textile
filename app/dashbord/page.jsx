"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TabsDemo } from "../components/AdminTabs";
import Adminnav from "../components/AdminNav";
import { clearAdminSession } from "../../lib/auth-session";

export default function Dashboard() {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function verifySession() {
      try {
        const response = await fetch("/api/auth", { cache: "no-store" });
        if (!response.ok) {
          clearAdminSession();
          if (!cancelled) router.replace("/03034367866");
          return;
        }
        if (!cancelled) setIsAuthorized(true);
      } catch {
        clearAdminSession();
        if (!cancelled) router.replace("/03034367866");
      }
    }

    verifySession();
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!isAuthorized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        Checking admin session...
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-background">
      <Adminnav />
      <section className="mx-auto max-w-[1400px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 border-b border-border py-8 md:flex-row md:items-end md:justify-between md:py-10">
          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
              Operations
            </p>
            <h1 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
              Staff dashboard
            </h1>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              Manage catalog, wholesale orders, and custom ribbon blueprints.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700">
              Categories API
            </span>
            <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              Products API
            </span>
            <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-700">
              Orders API
            </span>
          </div>
        </div>
        <div className="mt-8">
          <TabsDemo />
        </div>
      </section>
    </div>
  );
}
