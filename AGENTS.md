<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project started in [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed.
<!-- LOVABLE:END -->

## Numbers: Emaar or the Land Department, never typed in

- Every price, size, unit count, payment schedule, handover date and status
  lives in `src/data/projects.ts`, generated from Emaar's own pages and
  dated. Every registered sale, rent, count and median lives in
  `src/data/transactions.json`: Dubai Land Department registration records,
  generated from the data supplier's query results and dated. Presentation
  reads them; it never calculates beyond adding up counts, and never invents
  a default.
- On the site, registered figures and construction status are credited to
  the Dubai Land Department and to nobody else; the supplier is named only
  in `VERCEL-LAYER.md` and the generators. Do not add supplier names or
  links to page code or to the data files.
- An Emaar announcement the site reports (`src/data/business-district.ts`: Dubai Square Business District)
  quotes Emaar's release and says it is an announced plan. The release's exact sentences are kept in
  `design/business-district-sources.json`, and a test checks every figure on the page against them.
- If a figure is missing, show "on request" or leave the row out. A
  plausible-sounding number is wrong even when it is close.
- The area page and the buying guide quote Emaar's published figures with
  Emaar credited beside each one, in plain text. Editorial copy stays
  qualitative.
- Never link to a page of Emaar's website or any developer's website — no
  project page, source or "learn more" link, on any page, in any language,
  and not from FelicityBot. Visitors buy through us. The only exception, by
  the owner's decision: Emaar's brochure and floor-plan PDF files (project
  pages and FelicityBot). The data files keep Emaar's page addresses only as
  the record of where each figure came from.
  `src/test/no-developer-links.test.ts` enforces it.
- FelicityBot (the AI assistant) answers only from the knowledge text that
  `src/lib/felicitybot.knowledge.ts` renders from these same data files. To
  teach it a fact, change the data file; never type a figure into its rules
  or knowledge text. Its rules forbid estimates, ranges and yields, and it
  credits only Emaar and the Dubai Land Department.

## Three languages: English, Arabic, Chinese

- Every public page exists at its English address, at `/ar/…` (Arabic, right
  to left) and at `/zh/…` (Simplified Chinese). `/leads` is English only.
  How it works and how to write code for it: `src/i18n/README.md` — read it
  before touching any page text.
- All text a visitor sees goes through `t()` (in components `useT()`, in route
  heads `tFor(match.context.locale)`); English text is the key. Never build a
  sentence from translated pieces, and never type a figure into a key: figures
  come in through `{placeholders}` or stay inside data text the translation
  repeats unchanged.
- Translations live in `src/i18n/ar/*.json` and `src/i18n/zh/*.json`. After any
  text change or data refresh, run `npm run i18n:keys`; `npm test` fails while
  a key is untranslated, a translation changes a figure, or `keys.json` is
  stale. New text shows in English on the Arabic and Chinese pages until it is
  translated, so the site never breaks, but translate before shipping.
- English pages must not change when you touch translations or the language
  plumbing.

## Phones: the app layer

- On screens up to 640px wide the site behaves like an app: a slim top bar that shows the page title once the
  heading scrolls away, a bottom-sheet menu, a bottom tab bar (a price and contact bar on project pages), swipe rows,
  DLD tables as list rows, filters in a sheet, and short page transitions. Tablets and computers are unaffected.
- Its styles live in `src/styles/phone.css`, linked with `media="(max-width: 640px)"` after `styles.css`; every rule
  there also sits inside `@media (max-width:640px)`. Scripts use `PHONE_QUERY` / `isPhone()` and the helpers in
  `src/lib/phone.ts`: phone Back closes a sheet or viewer (`useBackCloses`), the sheet code loads only on phones
  (`loadDrawer`), and swipe rows with nothing focusable are keyboard-reachable (`usePhoneScrollRegion`). Swipe rows
  carry a `data-scroll-restoration-id` and are listed in the router's `scrollToTopSelectors`.
- A change meant for phones must leave wider screens pixel-identical: compare full-page screenshots at 1280, 1024
  and 768px before and after.

## Showcase architecture

- Shared showcase components (`src/components/showcase/shared.tsx`) own the
  header, footer, cards, status wording, price wording, WhatsApp URLs and the
  exact disclaimer, so every page says the same thing.
- Keep the brand lockup in the shared `Wordmark` with its pixel-tuned
  `.dxbch-*` styles, and serve every icon from `public/` wired through the
  root route head.
- Routes: `/` (home: snapshot, filterable collection, plans, latest
  transactions, district teaser, guide teaser, enquiry, FAQ), `/projects`
  (the same collection as a page of its own), `/projects/$slug`,
  `/payment-plans`, `/market`, `/area`, `/guide`, `/terms`, `/privacy`, `/cookies`, `/copyright`, `/contact`,
  `/leads`. Navigation links to pages, never to `/#section`; hash links are
  only for jumps within the page you are on.
- Search: titles stay within 60 characters and descriptions within 160
  (Chinese: 30 and 80; helpers and the brokerage's structured data in
  `src/lib/seo.ts`; a test enforces the limits for project pages). Every
  route head builds its tags with `pageHead()`, which adds the canonical
  address and the other two language versions. Route `head()` code must not import
  `transactions.json` — it would put the whole snapshot in every page's
  JavaScript. After adding a page, run `npm run sitemap`; a test fails if the
  sitemap misses a page or project.
- AI assistants and Bing: `/llms.txt` (`src/lib/llms.server.ts`, served by
  `src/routes/llms[.]txt.ts`) describes the site for AI assistants, built
  from the data files in the site's own wording. The numbers rules above
  hold there too (Emaar or the Land Department, dated, no other source, no
  link to Emaar's website); `src/test/llms.test.ts` enforces them. Once a
  deploy that adds pages or changes figures is live, run `npm run indexnow`
  (in a cloud session, `NODE_USE_ENV_PROXY=1 npm run indexnow`): it tells
  Bing and the other IndexNow search engines to fetch the pages (Google
  reads the sitemap). `public/<32 hex characters>.txt` is that scheme's
  proof of ownership, public by design; keep it.
- Canonical social-image metadata goes through the shared helper in each
  content route's head, never at the root or on missing projects. Project
  pages use their own `og.jpg`.
- Images are self-hosted WebP variants under `public/img`; render them with
  the shared `Picture` (srcset + sizes, lazy except the first on a page) and
  keep the gallery's lightbox, failure state and focus return.
- Visual tokens and reusable layout styles live in the global stylesheet;
  plan-bar proportions come solely from the supplied percentages.
- Accessibility: an automated scan (axe, WCAG 2.x A/AA) of every page type
  is clean in the three languages; keep it so. Headings never skip a level
  (on `/projects` a heading for screen readers sits between the page's h1
  and the cards' h3 titles); a control's spoken name contains the words or
  number printed on it, in every language (FelicityBot's launcher, the
  gallery cover's photo count); the floating WhatsApp and e-mail buttons sit
  inside the footer. `src/test/accessibility.test.tsx` holds these.
- Every response carries the security headers in `vite.config.ts`
  (`SECURITY_HEADERS`; see `VERCEL-LAYER.md`). They limit no script, style
  or media, so felicitypro.com still plays the videos in `public/felicitypro`
  from here; add no script policy without checking every page in a browser.
- Enquiries save to Neon through `src/lib/enquiries.functions.ts` with a
  WhatsApp fallback; the private `/leads` page is password-protected on the
  server. Nothing is emailed to visitors; with `RESEND_API_KEY` set, each new
  enquiry is also emailed to the operator only (`LEAD_EMAIL`, default
  `SITE.email`) — see `VERCEL-LAYER.md` and the Privacy Notice. A failed
  alert never fails the enquiry.
