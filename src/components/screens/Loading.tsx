/** Placeholder while a page's data streams in. */
export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <main className="grid max-w-3xl gap-6 px-3 py-8 md:mx-auto">
      <p role="status" className="text-fg-3">
        {label}
      </p>
    </main>
  );
}
