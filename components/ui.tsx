import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Reveal } from "@/components/reveal";

type Variant = "primary" | "secondary" | "quiet";

export function ButtonLink({ variant = "primary", size, iconOnly, className = "", children, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: "sm"; iconOnly?: boolean }) {
  const classes = ["dp-button control", `dp-button--${variant}`, size && "dp-button--sm", iconOnly && "dp-button--icon", className];
  return <Link className={classes.filter(Boolean).join(" ")} {...props}>{children}</Link>;
}

export function Tags({ items, label = "Technologies" }: { items: string[]; label?: string }) {
  if (!items.length) return null;
  return (
    <ul className="dp-tags" aria-label={label}>
      {items.map((item) => <li key={item}><span className="dp-tag label">{item}</span></li>)}
    </ul>
  );
}

export function SectionTitle({ id, children, intro }: { id: string; children: ReactNode; intro?: string }) {
  return (
    <Reveal className="dp-section">
      <div>
        <h2 id={id} className="title-1">{children}</h2>
        {intro ? <p className="body dp-secondary">{intro}</p> : null}
      </div>
    </Reveal>
  );
}
