import type { CSSProperties, ReactNode } from "react";
import type { ProjectImage } from "@/data/projects";
import { FILM_TALL, filmClip } from "@/data/film";
import { FilmEngine } from "./FilmEngine";
import { Picture } from "@/components/showcase/shared";
import { SplitText } from "./SplitText";

// The home page's film, ported from dubaihomevaluation.com (src/components/motion/ScrollFilm.tsx) and drawn from this
// site's own pictures: Emaar's renders and photos of the district, each credited in its corner. No footage is generated.
//
// Cinematic mode (src/styles/motion.css; motion allowed and a browser with scroll-driven animations): the film is a tall
// block whose stage stays pinned to the screen while it scrolls by. Scrolling plays it: each scene's picture slowly
// pushes in, the next scene's picture dissolves over it, and each scene's copy rises in and leaves at set points. All of
// it is CSS on the browser's compositor (transform and opacity only), so it stays smooth on phones, and nothing runs while
// the film is off screen. Still mode (reduced motion, no script, a browser without scroll-driven animations): the scenes
// are plain sections, one under the other, with the same pictures and copy.

export type FilmScene = {
  /** Unique in the film. */
  id: string;
  image: ProjectImage;
  /** The picture's credit, shown in the scene's corner (already translated; the picture's own alt text is its caption). */
  credit: string;
  /** A clip in src/data/film.json (scripts/film.mjs) made from the picture: it plays with the scroll once loaded. */
  clip?: string;
  /** Shown beside the credit while the clip plays (already translated): it says the motion is an AI visualisation. */
  clipLabel?: string;
  /** Screens of scrolling the scene lasts (default 1.4). */
  length?: number;
  /** The picture's focal point on narrow screens, where a landscape render is cropped (CSS object-position). */
  focus?: string;
  /** Where the copy sits. */
  place?: "middle" | "bottom";
  align?: "start" | "center";
  eyebrow?: ReactNode;
  /** The heading; one "|" marks a line break. The first scene's heading is the page's h1. */
  title: string;
  titleAs?: "h1" | "h2";
  titleId?: string;
  /** The heading's second line in italics. */
  emLast?: boolean;
  lead?: ReactNode;
  /** Links under the lead. Only the first scene may have them: a later scene's copy is invisible until its turn. */
  actions?: ReactNode;
  /** A short line before the credit in the corner. */
  note?: ReactNode;
};

/** How much of a scene the next one's dissolve takes, in screens of scrolling. */
const DISSOLVE = 0.4;

/**
 * `<ScrollFilm scenes={[…]} />`: the scenes' windows on the film's timeline are worked out here (as percentages of the
 * pinned stretch) and handed to the CSS as custom properties.
 */
export function ScrollFilm({ scenes }: { scenes: FilmScene[] }) {
  const lengths = scenes.map((s) => s.length ?? 1.4);
  const total = +lengths.reduce((a, b) => a + b, 0).toFixed(3);
  const pct = (screens: number) => +((screens / total) * 100).toFixed(3);
  const x = DISSOLVE;
  const clips = scenes.map((s) => filmClip(s.clip));
  let at = 0;
  return (
    <div className="film" style={{ "--film-len": total } as CSSProperties}>
      <div className="film-stage">
        {scenes.map((s, i) => {
          const start = at;
          const end = (at += lengths[i]!);
          const first = i === 0;
          const last = i === scenes.length - 1;
          const vars = {
            // the picture: dissolves in over the end of the scene before, pushes in until the scene ends
            "--media-in-a": pct(Math.max(0, start - x)),
            "--media-in-b": pct(start),
            "--push-a": pct(Math.max(0, start - x)),
            "--push-b": pct(Math.min(total, end + (last ? 0 : x))),
            // the copy: rises in once the picture has settled, leaves before the next dissolve
            "--copy-in-a": pct(start + x * 0.15),
            "--copy-in-b": pct(start + x * 0.9),
            "--copy-out-a": pct(end - x * 1.6),
            "--copy-out-b": pct(end - x * 0.5),
            ...(s.focus ? { "--focus": s.focus } : {}),
          } as CSSProperties;
          const H = s.titleAs ?? (first ? "h1" : "h2");
          return (
            // Each scene is the hero's markup (src/styles.css .hero…): the picture, its shade (.hero::after), the copy and
            // the corner line with the picture's credit.
            <section
              key={s.id}
              className="hero film-scene"
              data-scene={first ? "first" : last ? "last" : "middle"}
              data-place={s.place ?? (first ? "middle" : "bottom")}
              data-align={s.align ?? "start"}
              data-clip={clips[i] ? "" : undefined}
              data-from={pct(start)}
              data-to={pct(end)}
              style={vars}
            >
              <Picture img={s.image} className="hero-image" sizes="100vw" width={1600} priority={first} />
              {clips[i] ? <video className="film-video" muted playsInline preload="none" disablePictureInPicture disableRemotePlayback tabIndex={-1} aria-hidden="true" /> : null}
              <div className="container hero-content film-copy">
                <div className="film-copy-in">
                  {s.eyebrow ? <span className="eyebrow">{s.eyebrow}</span> : null}
                  <SplitText as={H} id={s.titleId} text={s.title} emLast={s.emLast} className={first ? "film-title" : undefined} />
                  {s.lead ? <p className="hero-description">{s.lead}</p> : null}
                  {s.actions && first ? <div className="hero-actions">{s.actions}</div> : null}
                </div>
              </div>
              <div className="container hero-bottom">
                {s.note ? <span>{s.note}</span> : null}
                <span>
                  {s.credit}
                  {clips[i] && s.clipLabel ? <span className="film-clip-label">{s.clipLabel}</span> : null}
                </span>
              </div>
            </section>
          );
        })}
      </div>
      {clips.some(Boolean) ? (
        <FilmEngine tallQuery={FILM_TALL} clips={clips.map((c) => (c ? { fps: c.fps, frames: c.frames, wide: c.wide.video, tall: c.tall.video } : null))} />
      ) : null}
    </div>
  );
}
