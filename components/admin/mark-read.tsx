"use client";

import { useEffect, useRef } from "react";
import { setInquiryStatus } from "@/lib/admin/actions";

/** Marks a new message as read once it is really open on screen. */
export function MarkRead({ id }: { id: string }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    void setInquiryStatus(id, "READ");
  }, [id]);
  return null;
}
