"use client";

import { useEffect } from "react";

// Shown instead of a blank error page when a signed-in page fails to load.
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    typeof error === "object" && error && "digest" in error ? String(error.digest) : null;

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-6 py-16">
      <h1 className="font-serif text-3xl">Something went wrong</h1>
      <p className="text-muted">
        This page couldn&apos;t load. Your writing is safe. Try again in a moment.
      </p>
      {digest && <p className="text-sm text-muted">Error code: {digest}</p>}
      <button
        onClick={() => retry()}
        className="self-start rounded-lg bg-accent px-4 py-2 text-sm font-medium text-on-accent"
      >
        Try again
      </button>
    </main>
  );
}
