"use client";

import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import Image from "next/image";
import { useLayoutEffect, useRef, useState, ViewTransition, type KeyboardEvent, type MouseEvent } from "react";
import { flushSync } from "react-dom";

type Picture = { id: string; url: string; alt: string; caption: string | null };
const icon = { size: 20, strokeWidth: 1.75, "aria-hidden": true, className: "dp-icon" } as const;

/** Screenshots, and a full-screen view of them. Swiping is the browser's own scrolling, so it feels native. */
export function Gallery({ images, title, coverOnly = false, morph }: { images: Picture[]; title: string; coverOnly?: boolean; morph?: { id: string; name: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const many = images.length > 1;

  // Next.js hides a page you leave instead of removing it. An open view would keep the next page locked.
  useLayoutEffect(() => {
    const view = dialog.current;
    return () => { clearTimeout(settle.current); view?.close(); };
  }, []);

  function onScroll() {
    const box = track.current;
    if (!box) return;
    const at = Math.round(box.scrollLeft / box.clientWidth);
    setIndex(at);
    // After a swipe the buttons continue from here. A timer, because older Safari has no "scrollend".
    clearTimeout(settle.current);
    settle.current = setTimeout(() => { goal.current = at; }, 120);
  }

  function goTo(next: number, smooth: boolean) {
    const box = track.current;
    if (!box) return;
    goal.current = Math.max(0, Math.min(images.length - 1, next));
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ left: goal.current * box.clientWidth, behavior: smooth && !calm ? "smooth" : "instant" });
  }

  function open(at: number) {
    // The large pictures are only added, and downloaded, when someone opens the view.
    flushSync(() => { setLoaded(true); setIndex(at); });
    dialog.current?.showModal();
    goTo(at, false);
  }

  // Keys jump without motion: they are pressed quickly and should answer at once.
  function onKeyDown(event: KeyboardEvent) {
    const next = { ArrowLeft: goal.current - 1, ArrowRight: goal.current + 1, Home: 0, End: images.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    goTo(next, false);
  }

  const closeOnEmpty = (event: MouseEvent) => {
    if (!(event.target as HTMLElement).closest("img, button, .dp-lightbox-bar")) dialog.current?.close();
  };

  // With a story below, only the card picture is shown here. The full-screen view still has them all.
  const cover = Math.max(0, images.findIndex((image) => image.id === morph?.id));

  return (
    <>
      <ul className="grid gap-4 md:grid-cols-2">
        {images.map((image, i) => {
          if (coverOnly && i !== cover) return null;
          const wide = coverOnly || (images.length % 2 === 1 && i === 0);
          const picture = <Image src={image.url} alt={image.alt} fill preload={coverOnly || i === 0} sizes={wide ? "(min-width: 1200px) 1150px, 100vw" : "(min-width: 768px) 600px, 100vw"} className="dp-media object-top" />;
          return (
            <li key={image.id} className={wide ? "md:col-span-2" : undefined}>
              <figure>
                <button type="button" className="dp-shot" onClick={() => open(i)} aria-label={`Open full screen: ${image.alt}`}>
                  {morph?.id === image.id ? <ViewTransition name={morph.name} share="morph" default="none">{picture}</ViewTransition> : picture}
                  <span className="dp-shot-cue"><Maximize2 size={16} strokeWidth={1.75} aria-hidden className="dp-icon" /></span>
                </button>
                {image.caption ? <figcaption className="small dp-secondary mt-2">{image.caption}</figcaption> : null}
              </figure>
            </li>
          );
        })}
      </ul>

      <dialog ref={dialog} className="dp-lightbox" aria-label={`Screenshots of ${title}`} onKeyDown={onKeyDown} onClick={closeOnEmpty}>
        <div
          ref={track}
          className="dp-lightbox-track"
          onScroll={onScroll}
        >
          {loaded ? images.map((image, i) => (
            <div key={image.id} className="dp-lightbox-slide" aria-hidden={i !== index}>
              <Image src={image.url} alt={image.alt} width={2000} height={1250} sizes="100vw" />
            </div>
          )) : null}
        </div>
        <div className="dp-lightbox-bar">
          <p className="small" aria-live="polite">
            {many ? <span className="label dp-secondary mr-3">{index + 1} of {images.length}</span> : null}{images[index]?.caption ?? images[index]?.alt}
          </p>
          <div className="flex">
            {many ? (
              <>
                <button type="button" className="dp-button dp-button--quiet dp-button--icon" aria-label="Previous picture" aria-disabled={index === 0} onClick={() => goTo(goal.current - 1, true)}><ChevronLeft {...icon} /></button>
                <button type="button" className="dp-button dp-button--quiet dp-button--icon" aria-label="Next picture" aria-disabled={index === images.length - 1} onClick={() => goTo(goal.current + 1, true)}><ChevronRight {...icon} /></button>
              </>
            ) : null}
            <button type="button" autoFocus className="dp-button dp-button--quiet dp-button--icon" aria-label="Close" onClick={() => dialog.current?.close()}><X {...icon} /></button>
          </div>
        </div>
      </dialog>
    </>
  );
}
