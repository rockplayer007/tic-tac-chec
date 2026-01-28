"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("ttc-theme");
    if (stored) {
      const prefersDark = stored === "dark";
      document.documentElement.classList.toggle("dark", prefersDark);
      setIsDark(prefersDark);
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    document.documentElement.classList.toggle("dark", media.matches);
    setIsDark(media.matches);
  }, []);

  function toggleTheme() {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("ttc-theme", next ? "dark" : "light");
    setIsDark(next);
  }

  return (
    <div className="fixed right-6 top-6 z-50">
      <Button
        variant="secondary"
        onClick={toggleTheme}
        aria-pressed={isDark}
      >
        {isDark ? "Light mode" : "Dark mode"}
      </Button>
    </div>
  );
}
