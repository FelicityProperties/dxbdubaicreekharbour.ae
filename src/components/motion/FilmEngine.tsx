"use client";

import { useEffect, useRef } from "react";

// Plays ScrollFilm's clips with the scroll (ported from dubaihomevaluation.com, src/components/motion/FilmEngine.tsx,
// for this site's single pinned stage). Each clip runs across its own scene's window of the film (data-from/data-to on
// the scene, as percentages of the film's pinned stretch). A clip loads only once the visitor scrolls: the scene on
// screen first, the next one once the current is under way, one download at a time, whole, into memory, so every seek
// is instant (its frames are all keyframes: scripts/film.mjs). A scene far from the screen is not loaded, and its
// download, if one is under way, is dropped. Until a clip is ready, or if it fails, or on a connection asking to save
// data, the scene keeps its picture.
//
// Each animation frame puts the scene on the frame of the scroll position: at once, with no easing behind the finger
// (FilmFollow says how a sudden jump is played through instead). One seek at a time, and the next goes as soon as the
// asked-for frame is on screen (requestVideoFrameCallback; 'seeked' where that is missing), always to the newest
// position, skipping frames the scroll has already passed. Nothing runs while the film is off screen. (The valuation
// site's lag fix of 18 Dec 2026, with its settings.)

export type EngineClip = { fps: number; frames: number; wide: string; tall: string };

/** How the shown frame follows the scroll. FilmEngine takes any of these (`follow`); FILM_FOLLOW has the defaults. */
export type FilmFollow = {
  /** Up to this speed, in screens of scrolling a second, the frame is exactly the scroll position's. What a move has
   * beyond it (a wheel notch without smooth scrolling, a drag of the scrollbar) is played through, not cut. */
  speed: number;
  /** How fast that is played through: the time constant of the catch-up, in ms. */
  ease: number;
  /** Hysteresis, in frames: the frame changes only once the position is this far past the middle between two frames,
   * so a finger resting on the boundary never makes them flicker. */
  hold: number;
  /** A seek whose frame has not come after this many ms is given up, and the next one goes. */
  stall: number;
};

/** Measured on a slowed-down phone on the valuation site; keep them. */
export const FILM_FOLLOW: FilmFollow = { speed: 2.5, ease: 50, hold: 0.2, stall: 500 };

const hasFrameCallback = typeof HTMLVideoElement !== "undefined" && "requestVideoFrameCallback" in HTMLVideoElement.prototype;

type Scene = {
  el: HTMLElement;
  video: HTMLVideoElement;
  clip: EngineClip;
  from: number;
  to: number;
  /** 0 waiting, 1 loading, 2 ready, 3 failed (the picture stays). */
  state: number;
  /** The frame position the film is at (fractional), and the scroll's own position at the last animation frame. */
  shown: number;
  target: number;
  /** The frame last asked for, and when (0: no seek in flight). */
  frame: number;
  seekAt: number;
  /** A requestVideoFrameCallback is pending. */
  watching: boolean;
  url?: string | undefined;
  ctrl?: AbortController | undefined;
};

export function FilmEngine({ clips, tallQuery, follow }: { clips: (EngineClip | null)[]; tallQuery: string; follow?: Partial<FilmFollow> | undefined }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { speed, ease, hold, stall } = { ...FILM_FOLLOW, ...follow };

  useEffect(() => {
    const film = ref.current?.closest<HTMLElement>(".film");
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!film || !document.documentElement.hasAttribute("data-motion") || !CSS.supports("animation-timeline: view()") || conn?.saveData) return;
    const tall = window.matchMedia(tallQuery).matches;
    const scenes: Scene[] = [];
    film.querySelectorAll<HTMLElement>(".film-scene").forEach((el, i) => {
      const clip = clips[i];
      const video = el.querySelector<HTMLVideoElement>("video.film-video");
      const from = Number(el.dataset["from"]);
      const to = Number(el.dataset["to"]);
      if (clip && video && to > from) scenes.push({ el, video, clip, from, to, state: 0, shown: 0, target: 0, frame: -1, seekAt: 0, watching: false });
    });
    if (!scenes.length) return;

    let alive = true;
    let raf = 0;
    let last = 0;
    let scrolled = window.scrollY > 0;
    let checkLoads = scrolled;
    let fast = false;
    let lastY = window.scrollY;
    let lastT = performance.now();
    let settle = 0;
    let onScreen = false;

    /** Where the film is, 0..100, over its pinned stretch, and how many pixels of scrolling that stretch takes. */
    const measure = () => {
      const r = film.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return { at: span > 0 ? Math.min(100, Math.max(0, (-r.top / span) * 100)) : 0, span };
    };
    const filmAt = () => measure().at;
    const progress = (s: Scene, at: number) => Math.min(1, Math.max(0, (at - s.from) / (s.to - s.from)));
    // Worth loading while the film is near and the scene is current or next; a download is dropped once far away.
    const near = () => {
      const r = film.getBoundingClientRect();
      return r.bottom > window.innerHeight * 0.5 && r.top < window.innerHeight * 1.5;
    };

    const load = (s: Scene) => {
      s.state = 1;
      s.ctrl = new AbortController();
      fetch(tall ? s.clip.tall : s.clip.wide, { signal: s.ctrl.signal })
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.blob();
        })
        .then((blob) => {
          if (!alive) return;
          s.ctrl = undefined;
          const v = s.video;
          s.url = URL.createObjectURL(blob);
          v.muted = true;
          v.addEventListener("seeked", () => {
            s.seekAt = 0;
            kick();
          });
          v.addEventListener(
            "loadeddata",
            () => {
              // Some browsers draw no frame of a video that has never played: play it for an instant. Where even a
              // muted video may not play (a phone's power saving), the picture stays.
              const ready = () => {
                v.pause();
                if (!alive) return;
                s.state = 2;
                s.frame = -1;
                // Straight to the frame of the scroll position (the clip may arrive part-way through its scene).
                s.shown = s.target = progress(s, filmAt()) * (s.clip.frames - 1);
                s.el.setAttribute("data-ready", "");
                checkLoads = true;
                kick();
              };
              const fail = () => {
                s.state = 3;
                checkLoads = true;
                kick();
              };
              const p = v.play();
              if (p) p.then(ready, fail);
              else ready();
            },
            { once: true },
          );
          v.addEventListener("error", () => (s.state = 3), { once: true });
          v.src = s.url;
          v.load();
        })
        .catch(() => {
          // Dropped because the visitor moved away: it may load again later.
          s.state = s.ctrl?.signal.aborted ? 0 : 3;
          s.ctrl = undefined;
          checkLoads = true;
          kick();
        });
    };

    // The scene on screen loads first; the next one once the current is under way. One download at a time.
    const loads = () => {
      checkLoads = false;
      if (!near()) {
        for (const s of scenes) if (s.state === 1 && s.ctrl) s.ctrl.abort();
        return;
      }
      // Nothing starts while the page flies past (a jump to a section below): the settled position decides.
      if (!scrolled || fast || scenes.some((s) => s.state === 1)) return;
      const at = filmAt();
      let cur = 0;
      scenes.forEach((s, i) => {
        if (at >= s.from - 2) cur = i;
      });
      const s = scenes[cur]!;
      if (s.state === 0) return load(s);
      const n = scenes[cur + 1];
      if (n && n.state === 0 && (s.state === 3 || progress(s, at) > 0.25)) load(n);
    };

    // The asked-for frame is on screen: the next seek may go. 'seeked' can come several frames later (Chrome first
    // decodes a few frames past the one asked for), so it is only the fallback.
    const watch = (s: Scene) => {
      if (!hasFrameCallback || s.watching) return;
      s.watching = true;
      s.video.requestVideoFrameCallback((_, meta) => {
        s.watching = false;
        if (!alive) return;
        if (s.seekAt && Math.abs(meta.mediaTime * s.clip.fps - s.frame) < 0.6) s.seekAt = 0;
        if (s.seekAt) watch(s);
        kick();
      });
    };
    const seek = (s: Scene, f: number, now: number) => {
      s.frame = f;
      s.seekAt = now;
      s.video.currentTime = (f + 0.5) / s.clip.fps;
      watch(s);
    };

    const tick = (now: number) => {
      raf = 0;
      if (checkLoads) loads();
      const dt = last ? Math.min(100, now - last) : 16.7;
      last = now;
      const k = 1 - Math.exp(-dt / ease);
      const { at, span } = measure();
      let busy = false;
      for (const s of scenes) {
        if (!onScreen || s.state !== 2) continue;
        const n = s.clip.frames - 1;
        const target = progress(s, at) * n;
        // Move with the scroll, exactly up to `speed`; whatever a sudden jump has beyond that is played through.
        const sceneSpan = (span * (s.to - s.from)) / 100;
        const cap = sceneSpan > 0 ? (speed * window.innerHeight * dt * n) / (1000 * sceneSpan) : n;
        s.shown += Math.max(-cap, Math.min(cap, target - s.target));
        s.target = target;
        s.shown += (target - s.shown) * k;
        if (Math.abs(target - s.shown) < 0.05) s.shown = target;
        else busy = true;
        // One seek at a time, to the newest position (a stuck one is given up).
        if (s.seekAt && now - s.seekAt > stall) s.seekAt = 0;
        let f = s.frame;
        if (f < 0 || Math.abs(s.shown - f) > 0.5 + hold) f = Math.min(n, Math.max(0, Math.round(s.shown)));
        if (!s.seekAt && f !== s.frame) seek(s, f, now);
        if (s.seekAt) busy = true;
      }
      if (busy) raf = requestAnimationFrame(tick);
      else last = 0;
    };
    const kick = () => {
      if (!raf && alive) raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      onScreen = !!e?.isIntersecting;
      checkLoads = true;
      kick();
    });
    io.observe(film);
    const onScroll = () => {
      // Faster than about three screens a second: a jump, not someone watching.
      const t = performance.now();
      fast = Math.abs(window.scrollY - lastY) / Math.max(1, t - lastT) > 3;
      lastY = window.scrollY;
      lastT = t;
      scrolled = true;
      checkLoads = true;
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        fast = false;
        checkLoads = true;
        kick();
      }, 160);
      kick();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    kick();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      for (const s of scenes) {
        s.ctrl?.abort();
        s.el.removeAttribute("data-ready");
        if (!s.url) continue;
        s.video.removeAttribute("src");
        s.video.load();
        URL.revokeObjectURL(s.url);
      }
    };
  }, [clips, tallQuery, speed, ease, hold, stall]);

  return <span ref={ref} hidden />;
}
