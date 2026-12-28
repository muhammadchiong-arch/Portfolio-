"use client";

import { Button } from "@/components/form";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="grid justify-items-start gap-4">
      <h1 className="title-2">Something went wrong</h1>
      <p className="body dp-secondary">Nothing was lost on the site. Try again in a moment.</p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
