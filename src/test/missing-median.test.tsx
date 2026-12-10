/**
 * A median the snapshot leaves empty (since December 2026 the data gives no median, 25th or 75th percentile for a group
 * of fewer than five records; its count stays) shows as one dash in the market tables and is left out of /llms.txt
 * and FelicityBot's knowledge. It is never printed as "— – —", "median price —" or "median —". Today's snapshot has
 * such groups only among buildings, so this runs on a copy of it with every median and percentile emptied.
 */
import type React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("@/data/transactions.json", async (importOriginal) => {
  const raw = (await importOriginal<{ default: unknown }>()).default;
  const empty = (v: unknown): unknown => (Array.isArray(v) ? v.map(empty) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, /^(median|p25|p75)/i.test(k) ? null : empty(x)])) : v);
  return { default: empty(raw) };
});
let href = "/market";
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ children, to }: { children?: React.ReactNode; to?: string }) => <a href={to}>{children}</a>,
  useRouter: () => ({ latestLocation: { publicHref: href } }),
}));

import { ByBedroomTables, ByBuildingTables } from "@/components/market/Market";
import { TX } from "@/data/transactions";
import { LOCALES, localizePath } from "@/i18n/locales";
import { loadMessages } from "@/i18n/messages";
import { KNOWLEDGE } from "@/lib/felicitybot.knowledge";
import { llmsText } from "@/lib/llms.server";

beforeAll(async () => { for (const locale of LOCALES) await loadMessages(locale); });

const QUOTED_DASH = /\b(median(?: [a-z/]+)*|price) —/;

describe("a median the snapshot leaves empty", () => {
  it("is empty in every group of this copy, and the counts stay", () => {
    const groups = [...TX.summary.sales, ...TX.summary.salesByBedroom, ...TX.summary.rentalsByBedroom, ...TX.byBuilding.sales, ...TX.byBuilding.rentals];
    expect(groups.length).toBeGreaterThan(0);
    for (const g of groups) {
      expect(g.count).toBeGreaterThan(0);
      expect(Object.entries(g).filter(([k, v]) => /^(median|p25|p75)/i.test(k) && v != null)).toEqual([]);
    }
  });

  it("shows one dash in the market tables, in every language", () => {
    for (const locale of LOCALES) {
      href = localizePath("/market", locale);
      const html = renderToStaticMarkup(<><ByBedroomTables /><ByBuildingTables /></>);
      expect(html, locale).toContain("<table");
      expect(html, locale).not.toContain("— – —");
      expect(html, locale).not.toMatch(/NaN|undefined|null/);
    }
  });

  it("is left out of /llms.txt and FelicityBot's knowledge", () => {
    expect(llmsText()).not.toMatch(QUOTED_DASH);
    expect(llmsText()).not.toContain("AED —");
    expect(KNOWLEDGE).not.toMatch(QUOTED_DASH);
  });
});
