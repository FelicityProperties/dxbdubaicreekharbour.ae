/**
 * The motion ported from dubaihomevaluation.com: the inline runtime (src/lib/motion.ts), the split-text headings
 * (src/components/motion/SplitText.tsx) and the home page's film (src/components/motion/ScrollFilm.tsx).
 */
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MOTION_RUNTIME } from "@/lib/motion";
import { SplitText, splitWords } from "@/components/motion/SplitText";
import { ScrollFilm, type FilmScene } from "@/components/motion/ScrollFilm";
import { DISTRICT } from "@/data/projects";
import filmData from "@/data/film.json";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

vi.mock("@/i18n/messages", async (orig) => ({ ...(await orig<object>()), useT: () => Object.assign((s: string) => s, { locale: "en" }) }));

describe("motion runtime (inlined in every page's head)", () => {
  it("is one self-contained script: it parses on its own and uses no bundler helper", () => {
    expect(() => new Function(MOTION_RUNTIME)).not.toThrow();
    expect(MOTION_RUNTIME).not.toMatch(/__name|__publicField|_interop|require\(|import\(/);
  });

  const run = (reduce: boolean) => {
    document.documentElement.removeAttribute("data-motion");
    const stubs = {
      IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
      matchMedia: (q: string) => ({ matches: q.includes("reduce") ? reduce : false, addEventListener() {} }),
    };
    vi.stubGlobal("IntersectionObserver", stubs.IntersectionObserver);
    vi.stubGlobal("matchMedia", stubs.matchMedia);
    Object.defineProperty(HTMLElement.prototype, "animate", { configurable: true, value: () => ({ pause() {}, play() {}, cancel() {}, finished: Promise.resolve() }) });
    new Function(MOTION_RUNTIME)();
    const attr = document.documentElement.getAttribute("data-motion");
    vi.unstubAllGlobals();
    return attr;
  };
  it("marks the page for motion, unless the visitor asks for reduced motion", () => {
    expect(run(false)).toMatch(/^(on|sda)$/);
    expect(run(true)).toBeNull();
  });
  it("does nothing in a browser without what it needs (the page stays as rendered)", () => {
    document.documentElement.removeAttribute("data-motion");
    expect(() => new Function(MOTION_RUNTIME)()).not.toThrow();
    expect(document.documentElement.hasAttribute("data-motion")).toBe(false);
  });
});

describe("split text", () => {
  it("keeps the line as it reads: words, and the spaces between them as text", () => {
    expect(splitWords("Payment plans at a glance")).toEqual(["Payment", " ", "plans", " ", "at", " ", "a", " ", "glance"]);
    expect(splitWords("Payment plans at a glance").join("")).toBe("Payment plans at a glance");
  });
  it("keeps a run of Latin words in an Arabic line in one box, so it still reads left to right", () => {
    const boxes = splitWords("مشاريع Creek Harbour من إعمار");
    expect(boxes).toContain("Creek Harbour");
    expect(boxes.join("")).toBe("مشاريع Creek Harbour من إعمار");
  });
  it("gives every Chinese character its box, with closing punctuation kept on the one before and Latin runs whole", () => {
    const boxes = splitWords("迪拜溪港，并排比较AED价格");
    expect(boxes).toEqual(["迪", "拜", "溪", "港，", "并", "排", "比", "较", "AED", "价", "格"]);
    expect(boxes.join("")).toBe("迪拜溪港，并排比较AED价格");
  });
  it("renders a heading whose text is exactly the line (once, with its break), words wrapped for motion", () => {
    const { container } = render(<SplitText as="h2" id="x" text="Payment plans|at a glance" reveal />);
    const h2 = container.querySelector("h2")!;
    expect(h2.id).toBe("x");
    expect(h2.getAttribute("data-reveal")).toBe("lines");
    expect(h2.textContent).toBe("Payment plansat a glance");
    expect(h2.querySelectorAll("br")).toHaveLength(1);
    expect(h2.querySelectorAll("[data-word] > span")).toHaveLength(5);
    expect(h2.querySelector("[aria-hidden], .sr-only, [aria-label]")).toBeNull();
  });
});

describe("the home page's film", () => {
  const img = (key: keyof typeof DISTRICT.images) => DISTRICT.images[key];
  const scenes: FilmScene[] = [
    { id: "a", image: img("hero"), credit: "Credit A", title: "Line one,|line two.", emLast: true, lead: "Lead", actions: <a href="#projects">Go</a>, note: "Note" },
    { id: "b", image: img("creek-beach-aerial"), credit: "Credit B", title: "Second", length: 1.2, place: "bottom", actions: <a href="#x">Never shown</a> },
    { id: "c", image: img("viewing-point"), credit: "Credit C", title: "Third", place: "bottom" },
  ];
  it("opens with the page's h1 and its links; later scenes are h2s without links, each with its picture's credit", () => {
    const { container } = render(<ScrollFilm scenes={scenes} />);
    const secs = [...container.querySelectorAll(".film-scene")];
    expect(secs.map((s) => s.getAttribute("data-scene"))).toEqual(["first", "middle", "last"]);
    expect(secs[0]!.querySelector("h1")!.textContent).toBe("Line one,line two.");
    expect(secs[0]!.querySelector("h1 em")).not.toBeNull();
    expect(secs.slice(1).map((s) => s.querySelector("h2")!.textContent)).toEqual(["Second", "Third"]);
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(secs.map((s) => s.querySelectorAll("a").length)).toEqual([1, 0, 0]);
    expect(secs.map((s) => s.querySelector(".hero-bottom")!.textContent)).toEqual(["NoteCredit A", "Credit B", "Credit C"]);
    // Only the first picture is fetched at once.
    expect(secs.map((s) => s.querySelector("img")!.getAttribute("loading"))).toEqual(["eager", "lazy", "lazy"]);
  });
  it("hands each scene its window on the film's timeline, in order and within it", () => {
    const { container } = render(<ScrollFilm scenes={scenes} />);
    const film = container.querySelector<HTMLElement>(".film")!;
    expect(film.style.getPropertyValue("--film-len")).toBe("4"); // 1.4 (default) + 1.2 + 1.4
    const v = (el: Element, k: string) => Number((el as HTMLElement).style.getPropertyValue(k));
    const secs = [...container.querySelectorAll(".film-scene")];
    for (const s of secs) {
      for (const k of ["--media-in-a", "--media-in-b", "--push-a", "--push-b", "--copy-in-a", "--copy-in-b", "--copy-out-a", "--copy-out-b"]) {
        expect(v(s, k), k).toBeGreaterThanOrEqual(0);
        expect(v(s, k), k).toBeLessThanOrEqual(100);
      }
      expect(v(s, "--copy-in-a")).toBeLessThan(v(s, "--copy-in-b"));
      expect(v(s, "--copy-out-a")).toBeLessThan(v(s, "--copy-out-b"));
    }
    // a scene's copy leaves before the next scene's picture has finished dissolving in
    for (let i = 0; i < secs.length - 1; i++) expect(v(secs[i]!, "--copy-out-b")).toBeLessThanOrEqual(v(secs[i + 1]!, "--media-in-b"));
  });
});

describe("the film's clips (public/film/, scripts/film.mjs)", () => {
  type Variant = { video: string; width: number; height: number; bytes: number; first: string; last: string };
  type Clip = { fps: number; frames: number; wide: Variant; tall: Variant };
  const clips = (filmData as { clips: Record<string, Clip> }).clips;
  const manifest = JSON.parse(readFileSync(resolve("tools/film/manifest.json"), "utf8")) as { clips: Record<string, { job: string; from: string; prompt: string }> };
  const onDisk = (url: string) => resolve("public", url.split("?")[0]!.replace(/^\//, ""));

  it("lists only clips that are on disk, each recorded with its render, job and prompt, within the size budget", () => {
    expect(Object.keys(clips).length).toBeGreaterThan(0);
    for (const [id, c] of Object.entries(clips)) {
      const m = manifest.clips[id];
      expect(m, id).toBeDefined();
      expect(m!.from, id).toMatch(/^public\/img\/district\/\d+-1600\.webp — .+\((Emaar)\)$/);
      expect(m!.prompt, id).toMatch(/Camera movement only/);
      for (const v of [c.wide, c.tall]) {
        for (const f of [v.video, v.first, v.last]) expect(existsSync(onDisk(f)), f).toBe(true);
        expect(statSync(onDisk(v.video)).size).toBe(v.bytes);
        // the page downloads a scene's clip whole: keep each light enough for a phone
        expect(v.bytes, `${id} ${v.video}`).toBeLessThan(v === c.tall ? 4.5e6 : 6.5e6);
      }
      expect(c.frames).toBeGreaterThan(24);
    }
  });

  it("plays a scene's clip over its picture, with the AI label beside the render's credit only there", () => {
    const id = Object.keys(clips)[0]!;
    const scenes: FilmScene[] = [
      { id: "a", image: DISTRICT.images["hero"], credit: "Credit A", title: "One", clip: id, clipLabel: "Emaar renders · AI visualisation" },
      { id: "b", image: DISTRICT.images["creek-island"], credit: "Credit B", title: "Two", clipLabel: "Emaar renders · AI visualisation" },
    ];
    const { container } = render(<ScrollFilm scenes={scenes} />);
    const [a, b] = [...container.querySelectorAll(".film-scene")];
    expect(a!.hasAttribute("data-clip")).toBe(true);
    expect(a!.querySelector("video.film-video")!.getAttribute("aria-hidden")).toBe("true");
    expect(a!.querySelector(".film-clip-label")!.textContent).toBe("Emaar renders · AI visualisation");
    // no clip, no video and no AI label: the picture is Emaar's render as it is
    expect(b!.hasAttribute("data-clip")).toBe(false);
    expect(b!.querySelector("video, .film-clip-label")).toBeNull();
    // the picture stays in the page (it is the still without motion, and what shows until the clip is ready)
    expect(a!.querySelector("img.hero-image")).not.toBeNull();
    expect(Number(a!.getAttribute("data-to"))).toBeGreaterThan(Number(a!.getAttribute("data-from")));
  });
});
