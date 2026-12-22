import type { Metadata } from "next";
import "./globals.css";
import "@slamina-pf/projects-story-book/styles.css";
import { ThemeScript } from "@/components/ThemeScript";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Homelab",
  description: "Family system on the homelab",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme class (.dark) is set on <html> before paint by ThemeScript, then kept in step by
    // ThemeProvider; suppressHydrationWarning because the server HTML never has it.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
