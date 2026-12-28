"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type StoryStep = { title: string; text: string; image: { url: string; alt: string; caption: string | null } };

/**
 * The case study beside a picture that stays in place. The picture changes with the part being read.
 * On small screens, and without JavaScript, every part simply has its own picture above it.
 */
export function ProjectStory({ steps }: { steps: StoryStep[] }) {
  const list = useRef<HTMLOListElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!list.current || !("IntersectionObserver" in window)) return;
    // The part being read is the last one that has reached the middle of the screen.
    // The tall area above the screen counts too, so a jump past the story, like the End key, still ends on the right part.
    const reached = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) reached.add(entry.target); else reached.delete(entry.target); });
        setActive(Math.max(0, reached.size - 1));
      },
      { rootMargin: "100000px 0px -50% 0px" },
    );
    Array.from(list.current.children).forEach((item) => observer.observe(item));
    // The pictures of the stage are added, and all loaded, once the story is close. So each one is ready before its own entrance.
    // On phones the stage does not exist, so nothing extra is loaded there.
    const loader = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setNear(true); loader.disconnect(); } }, { rootMargin: "800px 0px" });
    if (stage.current) loader.observe(stage.current);
    return () => { observer.disconnect(); loader.disconnect(); };
  }, []);

  return (
    <div className="dp-story">
      <ol ref={list} className="dp-story-steps">
        {steps.map(({ title, text, image }, i) => (
          <li key={title} data-active={i === active || undefined}>
            <figure className="dp-story-own">
              <span className="dp-story-frame"><Image src={image.url} alt={image.alt} fill sizes="100vw" className="object-cover object-top" /></span>
              {image.caption ? <figcaption className="small dp-secondary mt-2">{image.caption}</figcaption> : null}
            </figure>
            <h2 className="title-2">{title}</h2>
            <p className="body-lg mt-3 whitespace-pre-line">{text}</p>
          </li>
        ))}
      </ol>
      <div ref={stage} className="dp-story-stage">
        <div className="dp-story-frame">
          {near ? steps.map(({ title, image }, i) => (
            // Every picture up to the active one is open, so scrolling back closes them the same way.
            <div key={title} className="dp-story-picture" data-open={i <= active || undefined} aria-hidden={i !== active}>
              <Image src={image.url} alt={image.alt} fill loading="eager" sizes="(min-width: 1200px) 660px, 55vw" className="object-cover object-top" />
            </div>
          )) : null}
        </div>
        <p className="small dp-secondary mt-3">{steps[active]?.image.caption ?? "\u00a0"}</p>
      </div>
    </div>
  );
}
