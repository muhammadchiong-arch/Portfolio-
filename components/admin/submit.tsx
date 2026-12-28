"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/form";

/** A form button that shows it is working. */
export function Submit({ children, busyText }: { children: ReactNode; busyText: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit" variant="secondary" busy={pending}>{pending ? busyText : children}</Button>;
}
