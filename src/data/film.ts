// The home page film's encoded clips (public/film/<id>/), as scripts/film.mjs listed them in src/data/film.json. A scene
// whose clip is not listed shows its picture. The list is read when the page is built.
import data from "./film.json";

export type FilmVariant = { video: string; width: number; height: number; bytes: number; first: string; last: string };
export type FilmClip = { fps: number; frames: number; duration: number; wide: FilmVariant; tall: FilmVariant };
type Clips = { version: number; clips: Record<string, FilmClip | undefined> };

const CLIPS = data as unknown as Clips;

/** The clip of that name in src/data/film.json, or null. */
export function filmClip(id: string | undefined): FilmClip | null {
  return (id && CLIPS.clips[id]) || null;
}

/** Portrait screens get the tall (9:16) cut; the rest the wide one. FilmEngine uses the same query. */
export const FILM_TALL = "(max-aspect-ratio: 3/4)";
