"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  // Avoid a hydration mismatch: the actual theme isn't known until mounted
  // client-side, since it depends on localStorage/system preference.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isDark = mounted && theme === "dark";

  return (
    <>
      <Header title="Settings" />

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="mx-auto max-w-md space-y-4">
          <div className="rounded-lg border border-border bg-card p-6">
            <h2 className="mb-4 text-sm font-medium text-muted-foreground">
              Appearance
            </h2>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                </div>
                <div>
                  <Label htmlFor="dark-mode-switch">Dark Mode</Label>
                  <p className="text-xs text-muted-foreground">
                    {isDark ? "Currently on" : "Currently off"}
                  </p>
                </div>
              </div>
              <Switch
                id="dark-mode-switch"
                checked={isDark}
                onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
                aria-label="Toggle dark mode"
              />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
