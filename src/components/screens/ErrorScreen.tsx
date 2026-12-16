"use client";

import { Alert, type ApiProblem } from "@slamina-pf/projects-story-book";

/** A page whose data couldn't be loaded (API down, 429…). */
export function ErrorScreen({ title, problem }: { title: string; problem: ApiProblem }) {
  return (
    <main className="grid max-w-3xl gap-6 px-3 py-8 md:mx-auto">
      <h1 className="text-3xl font-medium text-heading">{title}</h1>
      <Alert variant={problem.status === 503 || problem.status === 429 ? "warning" : "danger"} message={problem.detail ?? "Something went wrong. Please try again."} />
    </main>
  );
}
