import type { Metadata } from "next";
import "./globals.css";
import "@slamina-pf/projects-story-book/styles.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Homelab",
  description: "Family system on the homelab",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme class (.dark) is set on <html> on the client by ThemeProvider.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
