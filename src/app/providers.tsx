"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "@slamina-pf/projects-story-book";

/** Client-side providers shared by every route. */
export function Providers({ children }: { children: ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
