"use client";

import { Play } from "lucide-react";
import { useLayoutEffect, useState } from "react";

/** Nothing is loaded from the video site until a visitor presses play. */
export function Video({ embed, title }: { embed: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  // Next.js hides a page you leave instead of removing it, so the sound would go on without this.
  useLayoutEffect(() => () => setPlaying(false), []);
  return (
    <div className="dp-video">
      {playing ? (
        <iframe src={embed} title={`Demo video of ${title}`} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
      ) : (
        <button type="button" onClick={() => setPlaying(true)}>
          <span className="dp-video-play"><Play size={24} strokeWidth={1.75} fill="currentColor" aria-hidden className="dp-icon" /></span>
          <span className="control">Play the demo video</span>
          <span className="small dp-secondary">Loads from {new URL(embed).hostname.replace(/^(www|player)\./, "").replace("-nocookie", "")}</span>
        </button>
      )}
    </div>
  );
}
