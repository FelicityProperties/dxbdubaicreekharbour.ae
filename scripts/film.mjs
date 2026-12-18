// Prepares the home page film's clips (src/components/motion/ScrollFilm.tsx), ported from dubaihomevaluation.com's
// tools/film/prepare.sh.
//
//   npm run film            every clip in tools/film/raw/ (creek-1.mp4, creek-2.mp4, …)
//
// A clip's file name (without .mp4) is its id: a ScrollFilm scene plays it with { clip: "creek-1" }. For each clip it
// writes, under public/film/<id>/:
//   wide.mp4   1600x900, for landscape screens
//   tall.mp4   720x1280, cut from the wide frame around the clip's focus (tools/film/manifest.json), for phones
//   first-wide.webp, first-tall.webp, last-wide.webp, last-tall.webp   the first and last frames
// and lists them in src/data/film.json, which the page reads when it is built. The videos are H.264 with every frame a
// keyframe, so any frame can be shown at once while scrolling; no sound; fast start. Raw downloads stay in
// tools/film/raw/ (git-ignored); what each clip is, where it came from and its prompt are in tools/film/manifest.json.
// Needs ffmpeg and ffprobe.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const RAW = join(ROOT, "tools/film/raw");
const OUT = join(ROOT, "public/film");
const DATA = join(ROOT, "src/data/film.json");
const MANIFEST = JSON.parse(readFileSync(join(ROOT, "tools/film/manifest.json"), "utf8"));
const FPS = 24;
const WIDE = { w: 1600, h: 900, crf: 29 };
const TALL = { w: 720, h: 1280, crf: 29 };

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
// Every frame a keyframe; aq-mode 3 spends more bits on dark gradients (the night sky), where blocks would show.
const X264 = ["-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-pix_fmt", "yuv420p", "-g", "1", "-keyint_min", "1", "-sc_threshold", "0", "-bf", "0", "-x264-params", "aq-mode=3", "-an", "-map_metadata", "-1", "-movflags", "+faststart"];
const frames = (file) => Number(run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_frames", "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", file]));
const hash = (file) => createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 10);
const poster = (video, n, out) => run("ffmpeg", ["-v", "error", "-y", "-i", video, "-vf", `select=eq(n\\,${n})`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "82", out]);

if (!existsSync(RAW)) throw new Error(`No clips: put them in ${RAW} (creek-1.mp4, …)`);
const ids = readdirSync(RAW).filter((f) => /^[a-z0-9][a-z0-9-]*\.mp4$/.test(f)).map((f) => f.slice(0, -4)).sort();
if (!ids.length) throw new Error(`No clips in ${RAW}`);

const clips = {};
for (const id of ids) {
  const meta = MANIFEST.clips?.[id];
  if (!meta) throw new Error(`${id}: no entry in tools/film/manifest.json (what it shows, its source and prompt)`);
  const src = join(RAW, `${id}.mp4`);
  const dir = join(OUT, id);
  mkdirSync(dir, { recursive: true });
  const wide = join(dir, "wide.mp4");
  const tall = join(dir, "tall.mp4");
  // Wide: fill the frame. Tall: the strip around the clip's focus (0 = left edge, 1 = right edge), at the tall shape.
  const focus = typeof meta.tallFocus === "number" ? meta.tallFocus : 0.5;
  run("ffmpeg", ["-v", "error", "-y", "-i", src, "-vf", `fps=${FPS},scale=${WIDE.w}:${WIDE.h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${WIDE.w}:${WIDE.h},setsar=1`, ...X264, "-crf", String(WIDE.crf), wide]);
  run("ffmpeg", ["-v", "error", "-y", "-i", src, "-vf", `fps=${FPS},crop='min(iw,ih*${TALL.w}/${TALL.h})':'min(ih,iw*${TALL.h}/${TALL.w})':'(iw-min(iw,ih*${TALL.w}/${TALL.h}))*${focus}':0,scale=${TALL.w}:${TALL.h}:flags=lanczos,setsar=1`, ...X264, "-crf", String(TALL.crf), tall]);
  const n = frames(wide);
  const nt = frames(tall);
  if (n !== nt) throw new Error(`${id}: ${n} wide frames but ${nt} tall frames`);
  for (const [v, file] of [["wide", wide], ["tall", tall]]) {
    poster(file, 0, join(dir, `first-${v}.webp`));
    poster(file, n - 1, join(dir, `last-${v}.webp`));
  }
  const url = (f) => `/film/${id}/${f}?v=${hash(join(dir, f))}`;
  const variant = (v, size) => ({ video: url(`${v}.mp4`), width: size.w, height: size.h, bytes: statSync(join(dir, `${v}.mp4`)).size, first: url(`first-${v}.webp`), last: url(`last-${v}.webp`) });
  clips[id] = { fps: FPS, frames: n, duration: +(n / FPS).toFixed(3), wide: variant("wide", WIDE), tall: variant("tall", TALL) };
  console.log(`${id}: ${n} frames; wide ${(clips[id].wide.bytes / 1e6).toFixed(1)} MB, tall ${(clips[id].tall.bytes / 1e6).toFixed(1)} MB`);
}
writeFileSync(DATA, `${JSON.stringify({ version: 1, clips }, null, 1)}\n`);
console.log(`wrote ${DATA}`);
