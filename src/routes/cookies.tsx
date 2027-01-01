import { createFileRoute } from "@tanstack/react-router";
import { SITE } from "@/data/projects";
import { COOKIES } from "@/data/legal";
import { LegalPage } from "@/components/showcase/LegalPage";
import { pageHead } from "@/lib/seo";
import { tFor, useT } from "@/i18n/messages";

export const Route = createFileRoute("/cookies")({
  head: ({ match }) => {
    const locale = match.context.locale;
    const t = tFor(locale);
    return pageHead({ locale, path: "/cookies", title: t("Cookies | {site}", { site: SITE.name }), description: t("This site sets no cookies. What it keeps in your browser instead, what each item is for, how long it stays and how to delete it."), largeCard: false });
  },
  component: CookiesPage,
});

function CookiesPage() {
  const t = useT();
  return <LegalPage doc={COOKIES} path="/cookies" other={{ to: "/privacy", label: t("Read the Privacy Notice →") }} />;
}
