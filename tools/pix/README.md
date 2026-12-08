# DLD snapshot: `src/data/transactions.json`

The registered sales and rents on the site (home, `/market`, project pages, the DLD figures card) come from Dubai
Land Department registration records, fetched through the PropertyIndex connector. The site credits the Dubai Land
Department only; the supplier is named here and in `VERCEL-LAYER.md`, never in page code, data or translations.

| File | What it is |
|---|---|
| `queries.json` | The 14 queries, exactly as run. Never edit one except to move the 12-month window. |
| `capture.py` | Copies each query's result, unchanged, out of the agent transcripts into `raw/`. |
| `build_transactions.py` | Builds `src/data/transactions.json` from `raw/`. |
| `project_map.json` | Register location → site project. It reproduces every building-to-project match of the 6 Nov 2026 snapshot. |
| `raw/` | The raw results, plus `asof.json` (the catalogue's as-of sentence). Kept local and git-ignored: the queries can always fetch them again. |

## "refresh pix"

1. Run every query in `queries.json` once, unchanged, with `mcp__PropertyIndex__propertyindex_query`. Run them in helper
   agents, so the rows never pass through the main conversation. Collect each agent's report as a list of
   `{"file", "queryId", "ok"}`.
   - The connector's `queryId` is a fingerprint of the query, so an unchanged query keeps its ID.
   - For example `sales_existing_p1.json` is `c3f624cc2dc6213f1999deac` (since the connector's December 2026 update;
     it was `d4bebca10c924aaaacd34c42` before).
   - In one of the agents, also call `mcp__PropertyIndex__propertyindex_catalog` once for the entity `sales`. Since
     December 2026 a query result states no load month ("No load date is given. Every record carries its own
     dates."); the catalogue states it: "…The current as-of month is November 2026: the period runs from 2025-12-01 to
     2026-11-30." (`catalog.semantics.medians.period`).
2. Copy the results out:
   `python3 -I tools/pix/capture.py <the run's transcript dir> <reports.json>`.
   It accepts only real results (a `rows` list plus `definitions`), never an agent's retelling, and saves the
   catalogue's as-of sentence, word for word, to `raw/asof.json`. Copy only this run's agent transcripts into the
   directory you give it.
3. Build the snapshot:
   `python3 -I tools/pix/build_transactions.py <today, YYYY-MM-DD>`.
   The site's line "DLD registrations loaded through <month>" is the catalogue's as-of month. The build refuses if a
   12-month aggregate came back incomplete, if `raw/asof.json` is older than the results (the catalogue lookup was
   skipped), or if the window in the queries is not the period the catalogue states.
4. **When the as-of month moves** (for example to "December 2026"):
   - Move the `between` dates of the seven 12-month queries in `queries.json`. The window is the 12 full months ending
     with the as-of month: the period the catalogue states.
   - Run them again and build.
   - `npm test` then says whether the DLD figures card moved. If it did, update `src/data/benefits.ts` and
     `design/benefits-sources.json` to the template in `Benefits.tsx`.
   - Since December 2026 the connector gives no median, P25 or P75 for a group of fewer than five records (its count
     stays): such a group shows a dash in the tables, and FelicityBot leaves the figure out.
5. Finish:
   - Run `npm run sitemap`, `npm test` and `NITRO_PRESET=vercel npm run build`.
   - Grep `src/`, `public/` and the build output for the supplier's name; it must be absent.
   - Commit and push, check the live site, and report in three lines.
   - Once the live site shows the new figures, run `NODE_USE_ENV_PROXY=1 npm run indexnow`, so Bing and the other
     IndexNow search engines fetch the pages again (`/llms.txt` updates itself).

Rows are ordered newest first, then by building, then by price (sales) or by start date (rentals). The latest-row
lists keep the 200 newest registrations of each kind. Related-party transfers and completion re-registrations are
left out of the sales rows. The 12-month summaries count apartments only.
