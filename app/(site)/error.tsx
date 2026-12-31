"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap grid min-h-svh max-w-3xl place-content-center justify-items-center py-32 text-center">
      <h1 className="display text-5xl">This page did not load</h1>
      <p className="my-6 text-lg">Something failed on our side. Your search and filters are kept in the address, so nothing is lost.</p>
      <button type="button" className="btn bg-gold text-navy" onClick={reset}>Try again</button>
    </div>
  );
}
