import { createFileRoute } from "@tanstack/react-router";
import { SITE } from "@/data/projects";
import { COPYRIGHT } from "@/data/legal";
import { LegalPage } from "@/components/showcase/LegalPage";
import { pageHead } from "@/lib/seo";
import { tFor, useT } from "@/i18n/messages";

export const Route = createFileRoute("/copyright")({
  head: ({ match }) => {
    const locale = match.context.locale;
    const t = tFor(locale);
    return pageHead({ locale, path: "/copyright", title: t("Copyright and reports | {site}", { site: SITE.name }), description: t("Who owns the pictures and text on this site, and how to tell us if something uses your work without permission or is wrong."), largeCard: false });
  },
  component: CopyrightPage,
});

function CopyrightPage() {
  const t = useT();
  return <LegalPage doc={COPYRIGHT} path="/copyright" other={{ to: "/terms", label: t("Read the Terms of Use →") }} />;
}
