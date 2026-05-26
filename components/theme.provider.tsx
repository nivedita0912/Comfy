"use client";

import * as React from "react";

import {
   ThemeProvider as NextThemesProvider,
   useTheme,
} from "next-themes";

import { Moon, Sun } from "lucide-react";

export function ThemeProvider({
   children,
   ...props
}: React.ComponentProps<typeof NextThemesProvider>) {

   return (

      <NextThemesProvider {...props}>

         {children}

      </NextThemesProvider>
   );
}

// ─────────────────────────────────────────────
// THEME TOGGLE BUTTON
// ─────────────────────────────────────────────
export function ThemeToggle() {
  const [mounted, setMounted] = React.useState(false);
  const { resolvedTheme, setTheme } = useTheme(); 

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <button
      onClick={() =>
        setTheme(resolvedTheme === "dark" ? "light" : "dark") 
      }
      className="p-2 rounded-lg border transition-all hover:scale-105"
    >
      {resolvedTheme === "dark" ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </button>
  );
}