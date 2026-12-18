import { ArrowUpRight } from "lucide-react";
import { useT } from "@/i18n/messages";

/** Only the referring site and the placement are sent, never any visitor or property details. */
export function InvestorReports({ placement }: { placement: "home" | "market" | "project" }) {
  const t = useT();
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-s-2 border-brass bg-background px-5 py-4 shadow-sm">
      <div className="min-w-0 flex-1 basis-64">
        <strong className="text-base font-semibold text-primary">{t("Dubai investor reports")}</strong>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          {t("Compare Creek Harbour with the wider Dubai market using Felicity Cockpit’s daily brief and monthly investor memo.")}
        </p>
      </div>
      <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary underline decoration-brass underline-offset-4"
        href={`https://felicitycockpit.com/pricing?utm_source=dxbdubaicreekharbour&utm_medium=referral&utm_campaign=reports_${placement}`}
        target="_blank" rel="noopener noreferrer">
        {t("See paid plans")} <ArrowUpRight className="size-4 rtl:-scale-x-100" aria-hidden="true" />
      </a>
    </div>
  );
}
