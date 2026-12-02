"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-clay-600">Something went wrong</p>
      <h1 className="mt-4 font-display text-4xl font-semibold">We hit a snag</h1>
      <p className="mt-3 max-w-md text-ink-500">
        Please try again. If the problem continues, our team is one message away.
      </p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={reset} className="btn-primary">
          Try again
        </button>
        <Link href="/" className="btn-secondary">
          Go home
        </Link>
      </div>
    </div>
  );
}
