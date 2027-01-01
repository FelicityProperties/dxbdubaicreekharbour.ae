/** /contact: who runs the site and how to reach us. Facts from SITE only; no form here (the other pages have one). */
import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/data/projects";
import { OFFICE_MAP_URL, WhatsApp, mailtoUrl } from "@/components/showcase/shared";
import { pageHead } from "@/lib/seo";
import { tFor, useT } from "@/i18n/messages";
import { Rich } from "@/i18n/rich";

export const Route = createFileRoute("/contact")({
  head: ({ match }) => {
    const locale = match.context.locale;
    const t = tFor(locale);
    return pageHead({ locale, path: "/contact", title: t("Contact us | {site}", { site: SITE.name }), description: t("WhatsApp, phone, email, office address and licence details of the Dubai brokerage that runs this site."), largeCard: false });
  },
  component: ContactPage,
});

function ContactPage() {
  const t = useT();
  const email = (s: string) => <a href={mailtoUrl()} className="underline underline-offset-4">{s}</a>;
  const phone = (s: string) => <a href={`tel:+${SITE.whatsapp}`} dir="ltr" className="whitespace-nowrap underline underline-offset-4">{s}</a>;
  return <main className="page-legal">
    <section className="page-hero"><div className="container"><span className="eyebrow">{SITE.company}</span><h1>{t("Contact us")}</h1><p>{t("Ask our team about any project in Dubai Creek Harbour, or about this site.")}</p></div></section>
    <section className="section"><div className="container legal-body">
      <section><h2>{t("Write or call")}</h2>
        <p><Rich text={t("WhatsApp and phone: <phone>{phone}</phone>", { phone: SITE.whatsappDisplay })} tags={{ phone }} /></p>
        <p><Rich text={t("Email: <email>{email}</email>", { email: SITE.email })} tags={{ email }} /></p>
        <div className="mt-5 flex flex-wrap gap-3"><WhatsApp /><Button asChild variant="outline"><a href={`tel:+${SITE.whatsapp}`}><Phone />{t("Call us")}</a></Button><Button asChild variant="outline"><a href={mailtoUrl()}><Mail />{t("Email")}</a></Button></div>
      </section>
      <section><h2>{t("Our office")}</h2>
        <p>{t("{address}, United Arab Emirates", { address: t(SITE.address) })}</p>
        <p><a href={OFFICE_MAP_URL} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{t("Open in Google Maps")}</a></p>
      </section>
      <section><h2>{t("The company")}</h2>
        <p>{t("Operated by {company} ({licence}).", { company: SITE.company, licence: t(SITE.licence) })}</p>
      </section>
      <section><h2>{t("If something went wrong")}</h2>
        <p><Rich text={t("For a complaint, write to <email>{email}</email> and tell us what happened and which page or enquiry it is about. We read every complaint.", { email: SITE.email })} tags={{ email }} /></p>
        <p><Rich text={t("If a page uses your work without permission or is wrong, see <copyright>Copyright and reports</copyright>.")} tags={{ copyright: (s) => <Link to="/copyright" className="underline underline-offset-4">{s}</Link> }} /></p>
      </section>
    </div></section>
  </main>;
}
