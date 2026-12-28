"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;

/** Many visitors have no mail app set up, so the address can also be copied. */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // The page is kept when you open a project, so the button is also reset. Or it would still say "Copied" when you come back.
  useEffect(() => () => {
    clearTimeout(timer.current);
    setCopied(false);
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      return; // The browser said no. The address is still next to the button.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button type="button" className="dp-button dp-button--secondary dp-button--sm control" onClick={copy}>
        {copied ? <Check {...icon} /> : <Copy {...icon} />}{copied ? "Copied" : "Copy email"}
      </button>
      <span className="sr-only" role="status">{copied ? "Email address copied" : ""}</span>
    </>
  );
}
