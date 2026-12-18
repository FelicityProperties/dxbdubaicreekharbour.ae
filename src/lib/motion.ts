/**
 * The motion runtime (ported from dubaihomevaluation.com, src/components/motion/runtime.ts): a small script inlined in
 * every page's <head> (src/routes/__root.tsx). It runs before the page is painted and before React hydrates, needs no
 * bundle, and never changes an attribute of an element React rendered (React would report a hydration mismatch), so:
 *
 * - It sets html[data-motion] when motion is allowed (no prefers-reduced-motion, a browser with IntersectionObserver and
 *   Web Animations). src/styles/motion.css gates the scroll-linked effects (the glass header, the progress line, the home
 *   page's film) on it.
 * - Reveals: every [data-reveal] element is watched. One already on screen when the page loads is left alone (it was
 *   seen). One below the fold gets its "from" state from a paused Web Animation (no CSS hides anything: without JS, in
 *   print and under reduced motion everything shows) and plays it when it enters. Elements added later (a client
 *   navigation) start hidden and play as soon as they are on screen. When an animation ends it is cancelled, so the
 *   element is left with its own styles (hover effects keep working).
 * - Without CSS scroll timelines (Firefox), it scrubs the scroll-progress line itself.
 *
 * data-reveal values: rise (default), fade, scale, card, lines (a SplitText heading: its words slide up behind their
 * line's mask, line by line), stagger (the element's children cascade, in reading order and diagonally across a grid).
 * Optional: data-reveal-delay (ms), data-reveal-step (ms between staggered items), data-reveal-duration (ms),
 * data-reveal-fx (the effect of a stagger's children).
 *
 * Keep the function self-contained (no outer references, no syntax newer than the browsers the site supports): it is
 * serialised with Function.prototype.toString, and src/test/motion.test.ts checks the text.
 */
function motionRuntime() {
  const w = window;
  const d = document;
  const de = d.documentElement;
  try {
    if (!("IntersectionObserver" in w) || !("animate" in de) || !w.matchMedia) return;
    const reduce = w.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;
    const sda = !!(w.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()"));
    de.setAttribute("data-motion", sda ? "sda" : "on");

    const EASE = "cubic-bezier(.16,1,.3,1)";
    // The individual translate and scale properties, so an element's own transform (a hover lift) is left alone.
    const fxOf = function (name: string): Keyframe[] {
      switch (name) {
        case "fade":
          return [{ opacity: 0 }, { opacity: 1 }];
        case "scale":
          return [
            { opacity: 0, scale: ".94" },
            { opacity: 1, scale: "1" },
          ];
        case "card":
          return [
            { opacity: 0, translate: "0 40px", scale: ".97" },
            { opacity: 1, translate: "0 0", scale: "1" },
          ];
        case "word":
          return [
            { opacity: 0, translate: "0 112%" },
            { opacity: 1, translate: "0 0" },
          ];
        default:
          return [
            { opacity: 0, translate: "0 28px" },
            { opacity: 1, translate: "0 0" },
          ];
      }
    };
    const num = function (el: Element, attr: string, fallback: number) {
      const v = parseFloat(el.getAttribute(attr) || "");
      return isNaN(v) ? fallback : v;
    };

    type Target = { el: HTMLElement; fx: string; order: number };
    type Pending = { targets: Target[]; anims: Animation[]; kind: string };

    // What moves when an element is revealed, and in which order.
    const targetsOf = function (el: HTMLElement, kind: string): Target[] {
      const list: Target[] = [];
      const add = function (nodes: ArrayLike<Element>, fx: string) {
        for (let i = 0; i < nodes.length; i++) list.push({ el: nodes[i] as HTMLElement, fx: fx, order: i });
      };
      if (kind === "stagger") {
        // children with a reveal of their own play it themselves
        const kids: Element[] = [];
        for (let c = 0; c < el.children.length; c++) if (!el.children[c]!.hasAttribute("data-reveal")) kids.push(el.children[c]!);
        add(kids, el.getAttribute("data-reveal-fx") || "rise");
      } else if (kind === "lines") add(el.querySelectorAll("[data-word] > span"), "word");
      else list.push({ el: el, fx: kind, order: 0 });
      return list;
    };

    const pending = new Map<Element, Pending>();
    const fresh = new Set<Element>();
    const known = new WeakSet<Element>();

    // The hidden state: each target's animation, created paused at its start.
    const prepare = function (el: HTMLElement) {
      const kind = el.getAttribute("data-reveal") || "rise";
      const targets = targetsOf(el, kind);
      const dur = num(el, "data-reveal-duration", kind === "lines" ? 1100 : 950);
      const anims: Animation[] = [];
      for (let i = 0; i < targets.length; i++) {
        const a = targets[i]!.el.animate(fxOf(targets[i]!.fx), { duration: dur, easing: EASE, fill: "both" });
        a.pause();
        anims.push(a);
      }
      pending.set(el, { targets: targets, anims: anims, kind: kind });
    };

    // Reading order for a stagger: rows top to bottom, and across each row from the start side, so a grid cascades
    // diagonally. Lines: every word of a line moves together.
    const orderOf = function (p: Pending): number[] {
      const ts = p.targets;
      const out: number[] = [];
      let i;
      if (p.kind === "stagger" || p.kind === "lines") {
        const rows: number[] = [];
        for (i = 0; i < ts.length; i++) {
          const top = Math.round(ts[i]!.el.getBoundingClientRect().top);
          let r = -1;
          for (let k = 0; k < rows.length; k++) if (Math.abs(rows[k]! - top) < 8) r = k;
          if (r < 0) {
            rows.push(top);
            r = rows.length - 1;
          }
          out.push(r);
        }
        if (p.kind === "stagger") {
          // add the column: the item's place in its row, counted from the start side
          const seen: number[] = [];
          for (i = 0; i < ts.length; i++) {
            const row = out[i]!;
            seen[row] = (seen[row] || 0) + 1;
            out[i] = row + (seen[row]! - 1);
          }
        }
        return out;
      }
      for (i = 0; i < ts.length; i++) out.push(ts[i]!.order);
      return out;
    };

    const play = function (el: Element) {
      const p = pending.get(el);
      if (!p) return;
      pending.delete(el);
      const base = num(el, "data-reveal-delay", 0);
      const step = num(el, "data-reveal-step", p.kind === "lines" ? 110 : 80);
      const order = orderOf(p);
      const cap = num(el, "data-reveal-cap", 8);
      for (let i = 0; i < p.anims.length; i++) {
        const a = p.anims[i]!;
        const effect = a.effect as KeyframeEffect | null;
        if (effect) effect.updateTiming({ delay: base + Math.min(order[i]!, cap) * step });
        a.play();
        a.finished.then(
          (function (x: Animation) {
            return function () {
              x.cancel();
            };
          })(a),
          function () {},
        );
      }
    };

    const showAll = function () {
      pending.forEach(function (p) {
        for (let i = 0; i < p.anims.length; i++) p.anims[i]!.cancel();
      });
      pending.clear();
    };

    const io = new IntersectionObserver(
      function (entries) {
        for (let i = 0; i < entries.length; i++) {
          const e = entries[i]!;
          const el = e.target as HTMLElement;
          if (fresh.has(el)) {
            // In the page as it loaded: on screen (or above it), it has been seen and stays as it is.
            fresh.delete(el);
            if (e.boundingClientRect.top < w.innerHeight) io.unobserve(el);
            else prepare(el);
            continue;
          }
          if (e.isIntersecting) {
            io.unobserve(el);
            play(el);
          }
        }
      },
      { rootMargin: "0px 0px -7% 0px" },
    );

    const add = function (el: HTMLElement, dynamic: boolean) {
      if (known.has(el)) return;
      known.add(el);
      if (dynamic) prepare(el);
      else fresh.add(el);
      io.observe(el);
    };
    const scan = function (node: Node, dynamic: boolean) {
      if (node.nodeType !== 1) return;
      const el = node as HTMLElement;
      if (el.hasAttribute("data-reveal")) add(el, dynamic);
      if (!el.firstElementChild) return;
      const list = el.querySelectorAll("[data-reveal]");
      for (let i = 0; i < list.length; i++) add(list[i] as HTMLElement, dynamic);
    };
    new MutationObserver(function (records) {
      const dynamic = d.readyState !== "loading";
      for (let i = 0; i < records.length; i++) {
        const added = records[i]!.addedNodes;
        for (let j = 0; j < added.length; j++) scan(added[j]!, dynamic);
      }
    }).observe(de, { childList: true, subtree: true });

    // At the very end of the page, whatever is on screen plays (it may never reach the line above the bottom edge).
    let endQueued = 0;
    const atEnd = function () {
      endQueued = 0;
      if (!pending.size || w.scrollY + w.innerHeight < de.scrollHeight - 4) return;
      pending.forEach(function (_p, el) {
        if (el.getBoundingClientRect().top < w.innerHeight) {
          io.unobserve(el);
          play(el);
        }
      });
    };
    w.addEventListener(
      "scroll",
      function () {
        if (!endQueued && pending.size) endQueued = requestAnimationFrame(atEnd);
      },
      { passive: true },
    );

    w.addEventListener("beforeprint", showAll);
    const stop = function () {
      if (reduce.matches) {
        showAll();
        io.disconnect();
        de.removeAttribute("data-motion");
      }
    };
    if (reduce.addEventListener) reduce.addEventListener("change", stop);

    // Without CSS scroll timelines, the progress line is scrubbed here (a paused animation, no attribute changes).
    if (!sda) {
      let bar: Animation | null = null;
      let queued = 0;
      const update = function () {
        queued = 0;
        const t = bar && (bar.effect as KeyframeEffect | null);
        let a = bar;
        if (!a || !t || !t.target || !t.target.isConnected) {
          const node = d.getElementById("dxbch-progress");
          if (!node) return;
          a = bar = node.animate([{ scale: "0 1" }, { scale: "1 1" }], { duration: 1000, fill: "both" });
          a.pause();
        }
        const max = de.scrollHeight - w.innerHeight;
        a.currentTime = max > 0 ? Math.min(1, Math.max(0, w.scrollY / max)) * 1000 : 0;
      };
      w.addEventListener(
        "scroll",
        function () {
          if (!queued) queued = requestAnimationFrame(update);
        },
        { passive: true },
      );
    }
  } catch (e) {
    // Motion is decoration: if anything fails, the page stays as rendered.
  }
}

/** The runtime as the text of an inline script. */
export const MOTION_RUNTIME = `(${motionRuntime.toString()})();`;
