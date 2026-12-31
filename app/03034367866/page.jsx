"use client";

import { Ribbon, KeyIcon, Lock, Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ThemeSwitcher from "../components/ThemeSwitcher";
import { saveAdminSession } from "../../lib/auth-session";

export default function Page() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth", { cache: "no-store" })
      .then((response) => {
        if (!cancelled && response.ok) router.replace("/dashbord");
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [router]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }


  async function handlelogin(e) {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("/api/auth", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: form.username,
          passward: form.password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Invalid username or password.");
        return;
      }

      saveAdminSession(result.username);

      router.push("/dashbord");

    } catch (error) {
      console.error("Login error:", error);
      setError("Login failed. Please try again.");
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--primary)_0%,transparent_50%)] opacity-15" />
      <div className="absolute top-4 right-4 z-10">
        <ThemeSwitcher />
      </div>

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <Ribbon className="size-6" />
          </span>
          <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            Sign in
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Uniform Textile Industry
          </p>
        </div>

        <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-xl sm:p-7">
          <div className="mb-6 flex items-center gap-2">
            <Lock className="size-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-wide text-foreground uppercase">
              Account login
            </h2>
          </div>

          <form className="flex flex-col gap-4" onSubmit={handlelogin}>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="username"
                className="text-sm font-medium text-foreground"
              >
                Username
              </label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Enter username"
                value={form.username}
                onChange={handleChange}
                required
                className="h-11 rounded-xl bg-muted/40"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter password"
                  required
                  className="h-11 rounded-xl bg-muted/40 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? (
                    <Eye className="size-5" />
                  ) : (
                    <EyeOff className="size-5" />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <Button
              type="submit"
              className="mt-2 h-11 w-full gap-2 rounded-full text-base font-semibold"
            >
              <KeyIcon className="size-4" />
              Login
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
