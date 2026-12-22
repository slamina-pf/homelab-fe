"use client";

import { themeScript } from "@slamina-pf/projects-story-book";

/**
 * The library's pre-paint theme script, for `<head>`: sets `.dark` on `<html>` from the saved
 * theme before the browser paints, so dark-mode users don't see a light flash. A client
 * component only because the library may be imported from client files; it's still
 * server-rendered into the HTML, which is where it runs.
 */
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
