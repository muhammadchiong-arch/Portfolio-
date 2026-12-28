"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page grid justify-items-start gap-4 pt-24">
      <h1 className="title-1">Something went wrong</h1>
      <p className="body dp-secondary">The page could not load. Try again in a moment.</p>
      <button type="button" className="dp-button dp-button--primary control" onClick={reset}>Try again</button>
    </div>
  );
}
