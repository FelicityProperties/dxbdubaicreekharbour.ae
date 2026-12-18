"use client";

import { useEffect, useRef } from "react";

// Plays ScrollFilm's clips with the scroll (ported from dubaihomevaluation.com, src/components/motion/FilmEngine.tsx,
// for this site's single pinned stage). Each clip runs across its own scene's window of the film (data-from/data-to on
// the scene, as percentages of the film's pinned stretch). A clip loads only once the visitor scrolls: the scene on
// screen first, the next one once the current is under way, one download at a time, whole, into memory, so every seek
// is instant (its frames are all keyframes: scripts/film.mjs). A scene far from the screen is not loaded, and its
// download, if one is under way, is dropped. Each animation frame eases the shown frame towards the scroll position and
// asks for at most one seek at a time; nothing runs while the film is off screen. Until a clip is ready, or if it fails,
// or on a connection asking to save data, the scene keeps its picture.

export type EngineClip = { fps: number; frames: number; wide: string; tall: string };

type Scene = {
  el: HTMLElement;
  video: HTMLVideoElement;
  clip: EngineClip;
  from: number;
  to: number;
  /** 0 waiting, 1 loading, 2 ready, 3 failed (the picture stays). */
  state: number;
  shown: number;
  frame: number;
  seekAt: number;
  url?: string | undefined;
  ctrl?: AbortController | undefined;
};

export function FilmEngine({ clips, tallQuery }: { clips: (EngineClip | null)[]; tallQuery: string }) {
  const ref = useRef<HTMLSpanElement>(null);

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
      if (clip && video && to > from) scenes.push({ el, video, clip, from, to, state: 0, shown: 0, frame: -1, seekAt: 0 });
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

    /** Where the film is, 0..100, over its pinned stretch. */
    const filmAt = () => {
      const r = film.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(100, Math.max(0, (-r.top / span) * 100)) : 0;
    };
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

    const tick = (now: number) => {
      raf = 0;
      if (checkLoads) loads();
      const dt = last ? Math.min(100, now - last) : 16.7;
      last = now;
      const k = 1 - Math.pow(0.8, dt / 16.7);
      const at = filmAt();
      let busy = false;
      for (const s of scenes) {
        if (!onScreen || s.state !== 2) continue;
        const target = progress(s, at) * (s.clip.frames - 1);
        s.shown += (target - s.shown) * k;
        if (Math.abs(target - s.shown) < 0.05) s.shown = target;
        else busy = true;
        // One seek at a time (a stuck one is given up after half a second).
        if (s.seekAt && now - s.seekAt > 500) s.seekAt = 0;
        const f = Math.round(s.shown);
        if (!s.seekAt && f !== s.frame) {
          s.frame = f;
          s.seekAt = now;
          s.video.currentTime = (f + 0.5) / s.clip.fps;
        }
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
  }, [clips, tallQuery]);

  return <span ref={ref} hidden />;
}
