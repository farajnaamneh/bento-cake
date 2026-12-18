"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { WIDE_LAYOUT, WIDE_QUERY } from "@/lib/wide-layout";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  return subscribeTo(REDUCED_MOTION, onChange);
}

function subscribeWide(onChange: () => void) {
  return subscribeTo(WIDE_QUERY, onChange);
}

function subscribeTo(media: string, onChange: () => void) {
  const query = window.matchMedia(media);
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

/** Desktop layout on and the window wide enough for it. Read together with the motion preference, before any video renders. */
function useWideHero(): boolean {
  return useSyncExternalStore(
    subscribeWide,
    () => WIDE_LAYOUT && window.matchMedia(WIDE_QUERY).matches,
    () => false,
  );
}

/**
 * Short silent cake reel behind the home hero text (trial, see PR #23).
 * The hero's next/image stays underneath as the first paint and LCP element; the video
 * only shows once it is playing, and its first frame is the same birthday cake photo (images/hero.webp).
 * With prefers-reduced-motion nothing loads and only the photo shows (WCAG 2.3.3).
 * The pause button covers WCAG 2.2.2 (moving content longer than 5 seconds).
 * Every frame keeps the hero text at >= 5.5:1 under the tint and scrim (measured on all frames of both reels:
 * phone 5.64:1, wide 5.50:1). The photos are the bakery's products on white, so white is the worst case.
 * The desktop layout has its own wide video (a product on each side, the middle left empty under the text).
 * Only one <video> exists at a time, so each device downloads only its own file.
 */
export function HeroReel() {
  const wide = useWideHero();
  // Kept here, not in the reel: turning the device swaps the reel, and a paused one must stay paused.
  const [pausedByUser, setPausedByUser] = useState(false);
  // Unmounting the reel when the preference turns on also resets its state when it turns off again.
  return useReducedMotion() ? null : (
    <Reel key={wide ? "wide" : "phone"} wide={wide} autoPlay={!pausedByUser} onToggle={setPausedByUser} />
  );
}

type ReelProps = { wide: boolean; autoPlay: boolean; onToggle: (paused: boolean) => void };

function Reel({ wide, autoPlay, onToggle }: ReelProps) {
  const file = wide ? "/videos/hero-reel-wide" : "/videos/hero-reel";
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  // Follows the video itself, so the label is right even when the browser blocks or pauses autoplay.
  const [paused, setPaused] = useState(true);

  function toggle() {
    const v = video.current;
    if (!v) return;
    onToggle(!v.paused);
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
        autoPlay={autoPlay}
        muted
        loop
        playsInline
        preload="none"
        // The wide still is already underneath (app/(customer)/page.tsx), so it is not downloaded again here.
        poster={wide ? undefined : "/images/hero.webp"}
        aria-hidden="true"
        tabIndex={-1}
        onPlaying={() => {
          setPlaying(true);
          setPaused(false);
        }}
        onPause={() => setPaused(true)}
        className={`absolute inset-0 size-full object-cover wide:object-right wide-lg:object-center transition-none ${playing ? "opacity-100" : "opacity-0"}`}
      >
        <source src={`${file}.webm`} type="video/webm" />
        <source src={`${file}.mp4`} type="video/mp4" />
      </video>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "הפעלת הסרטון" : "עצירת הסרטון"}
        className="absolute bottom-[6px] end-[6px] z-10 size-11 grid place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-white wide:bottom-[20px] wide:end-[20px]"
      >
        <span
          aria-hidden="true"
          className="size-[26px] grid place-items-center rounded-full border border-white/85 bg-black/20 wide:size-11 wide:bg-black/55"
        >
          {paused ? (
            <svg viewBox="0 0 10 10" className="size-[10px] ms-[2px] wide:size-[14px]">
              <path d="M2 1l7 4-7 4z" fill="#fff" />
            </svg>
          ) : (
            <svg viewBox="0 0 10 10" className="size-[10px] wide:size-[14px]">
              <path d="M2.5 1.5v7M7.5 1.5v7" stroke="#fff" strokeWidth="1.5" />
            </svg>
          )}
        </span>
      </button>
    </>
  );
}
