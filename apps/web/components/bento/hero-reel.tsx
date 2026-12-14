"use client";

import { useRef, useState, useSyncExternalStore } from "react";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** True on the server and until hydration, so the video never renders before we know the preference. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => true,
  );
}

/**
 * Short silent cake reel behind the home hero text (trial, see PR #23).
 * The hero's next/image stays underneath as the first paint and LCP element; the video
 * only shows once it is playing, and its first frame is the same berry photo.
 * With prefers-reduced-motion nothing loads and only the photo shows (WCAG 2.3.3).
 * The pause button covers WCAG 2.2.2 (moving content longer than 5 seconds).
 * Every frame keeps the hero text at >= 5.64:1 under the tint and scrim (measured on all frames).
 */
export function HeroReel() {
  // Unmounting the reel when the preference turns on also resets its state when it turns off again.
  return useReducedMotion() ? null : <Reel />;
}

function Reel() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Follows the video itself, so the label is right even when the browser blocks or pauses autoplay.
  const [paused, setPaused] = useState(true);

  function toggle() {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      void v.play().catch(() => undefined);
    } else {
      v.pause();
    }
  }

  return (
    <>
      <video
        ref={video}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        poster="/images/cake_berry.jpg"
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setPaused(false);
        }}
        onPause={() => setPaused(true)}
        className={`absolute inset-0 size-full object-cover transition-none ${playing ? "opacity-100" : "opacity-0"}`}
      >
        <source src="/videos/hero-reel.webm" type="video/webm" />
        <source src="/videos/hero-reel.mp4" type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "הפעלת הסרטון" : "עצירת הסרטון"}
        className="absolute bottom-[6px] end-[6px] z-10 size-11 grid place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
      >
        <span
          aria-hidden="true"
          className="size-[26px] grid place-items-center rounded-full border border-white/85 bg-black/20"
        >
          {paused ? (
            <svg viewBox="0 0 10 10" className="size-[10px] ms-[2px]">
              <path d="M2 1l7 4-7 4z" fill="#fff" />
            </svg>
          ) : (
            <svg viewBox="0 0 10 10" className="size-[10px]">
              <path d="M2.5 1.5v7M7.5 1.5v7" stroke="#fff" strokeWidth="1.5" />
            </svg>
          )}
        </span>
      </button>
    </>
  );
}
