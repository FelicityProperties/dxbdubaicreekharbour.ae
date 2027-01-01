/**
 * Terms of Use, Privacy Notice, Cookies, and Copyright and reports, as structured sections rendered by
 * src/components/showcase/LegalPage.tsx. {{company}}, {{licence}}, {{broker}},
 * {{address}}, {{noc}} and {{email}} are filled from SITE at render time. Plain English on purpose: a buyer should
 * understand every line without a lawyer.
 */
import type { LegalDoc } from "@/components/showcase/LegalPage";

export const TERMS: LegalDoc = {
  "title": "Terms of Use",
  "intro": "These terms explain what DXB Creek Harbour is, what you can expect from the information on it, and the ground rules for using it. If anything is unclear, ask us; our contact details are at the end.",
  "lastUpdated": "2027-01-01",
  "sections": [
    {
      "heading": "Who runs this site",
      "paragraphs": [
        "DXB Creek Harbour, at dxbdubaicreekharbour.ae, is an independent property showcase. It is run by {{company}}, a Dubai real-estate brokerage registered with the Real Estate Regulatory Agency ({{licence}}), from {{address}}. The broker responsible for the site is {{broker}}. In these terms, \"we\", \"us\" and \"the operator\" all mean {{company}}.",
        "We are not Emaar. This site is not owned, operated, sponsored or endorsed by Emaar Properties PJSC, the developer of the projects shown here. Emaar has given {{company}} a no-objection certificate, dated {{noc}}, to market Emaar's projects through print and digital media at the prices Emaar publishes on its own website. Emaar has not reviewed or approved the content of this site; that is ours."
      ]
    },
    {
      "heading": "Where the figures come from",
      "paragraphs": [
        "The prices, unit sizes, unit counts, payment schedules and handover dates shown for each project are Emaar's own published figures. Each project page shows the date we last checked those figures. Emaar can change any of these at any time, so a figure that was right on the date shown may not be right today.",
        "The site also shows registered sales and tenancy contracts for Dubai Creek Harbour. These come from Dubai Land Department registration records. The construction status shown for each project comes from the same Dubai Land Department records. They are shown as what was registered, not as valuations and not as an estimate of what any home is worth now. Each set of records carries the date we took the snapshot and the month the records run up to.",
        "Treat every number on the site as a starting point, not a final answer. Before you commit to anything, confirm the current figure with Emaar or the seller in writing."
      ]
    },
    {
      "heading": "Nothing here is advice, an offer or a contract",
      "paragraphs": [
        "We do not give investment, legal, tax or immigration advice on this site. It describes projects; it does not tell you whether buying is right for you. For those questions, talk to a qualified adviser who knows your circumstances.",
        "Where the site describes the benefits of buying in Dubai Creek Harbour, including residency visas such as the Golden Visa, that is general information only. Visa rules, including the minimum property value and other conditions, are set by the UAE authorities and can change, and whether you qualify depends on your own circumstances. We do not confirm anyone's eligibility. Check the current rules with the relevant authority or a qualified adviser before you rely on them.",
        "Nothing on this site is an offer to sell you a property. Reading it, or sending us an enquiry, does not create a contract between you and us, or between you and Emaar. If you decide to buy, that happens on Emaar's or the seller's own sale documents, which set out the real price, payment plan, specification and handover terms. Those documents are what count, not this site.",
        "We make no guarantees about availability, price, handover date, rental income or returns. A unit shown here may already be sold, a payment plan may have changed, and a handover date may move."
      ]
    },
    {
      "heading": "Whose material this is",
      "paragraphs": [
        "The project images, renders, brochures and floor plans belong to Emaar, and the project and brand names belong to their owners. We show them to describe the projects and for no other purpose. You may not copy or reuse them except as Emaar's own terms allow.",
        "The site's own text, layout and design belong to the operator. You are welcome to read the site and share links to it. Please do not copy pages, scrape the data or present our content as your own.",
        "If something on the site uses your work without permission, or is wrong, our <copyright>Copyright and reports</copyright> page says how to tell us."
      ]
    },
    {
      "heading": "Links to other websites",
      "paragraphs": [
        "Pages link to Emaar's PDF brochures and floor plans, which open on Emaar's website, and to Google Maps. Those services belong to other companies and have their own terms and privacy rules. We do not control them and are not responsible for what they show or how they handle your information.",
        "The footer also links to our other websites. These terms cover this site only."
      ]
    },
    {
      "heading": "Enquiries and WhatsApp",
      "paragraphs": [
        "If you fill in the enquiry form, we use what you give us to answer you and to follow up about the projects you asked about. We pass your interest on to the developer only if you ask us to. We never sell your details or hand them to anyone else for marketing. For the full picture of what we collect, where it is kept, how long we keep it and how to ask us to delete it, see our Privacy Notice.",
        "Messages you send us on WhatsApp are carried by WhatsApp, which is run by Meta, under WhatsApp's own terms and privacy policy.",
        "Please use the form for genuine enquiries only. Do not use it to send spam, abusive content or anything unlawful."
      ]
    },
    {
      "heading": "FelicityBot, the AI assistant",
      "paragraphs": [
        "FelicityBot is an automated assistant powered by an AI model. It writes each answer automatically from the figures and text published on this site: Emaar's published figures and Dubai Land Department registration records, with the dates shown on the site.",
        "It can make mistakes, misread a question or leave something out. Its answers are general information, not advice, an offer or a promise, and they do not change these terms. Confirm any figure with us or with Emaar before you rely on it.",
        "Please do not send FelicityBot passport or Emirates ID numbers, payment details or passwords, and do not use it for anything unlawful or abusive. If you ask it to pass your details to us, it saves them as an enquiry, as described in our Privacy Notice."
      ]
    },
    {
      "heading": "What we are responsible for",
      "paragraphs": [
        "We try to keep the site accurate and working, but we cannot promise that it will always be up to date, free of errors or available. We provide it as it is.",
        "As far as the law of the United Arab Emirates allows, we are not liable for any loss that comes from relying on information on this site, from a figure that has changed since we checked it, from another website we link to, or from the site being unavailable. Nothing in these terms limits any liability that the law does not allow us to limit."
      ]
    },
    {
      "heading": "Changes to the site and these terms",
      "paragraphs": [
        "We may change, pause or close the site at any time, and we may change these terms. When we do, we update the date at the top of this page. Using the site after a change means you accept the new terms. If you do not agree with them, please stop using the site."
      ]
    },
    {
      "heading": "Governing law",
      "paragraphs": [
        "These terms are governed by the law of the United Arab Emirates. Any dispute about the site or these terms will be dealt with by the courts of Dubai."
      ]
    },
    {
      "heading": "How to contact us",
      "paragraphs": [
        "For questions about these terms, the site or your details, message us on WhatsApp at +971 56 352 0611 or email {{email}}."
      ]
    }
  ]
};

export const PRIVACY: LegalDoc = {
  "title": "Privacy Notice",
  "intro": "This notice explains what DXB Creek Harbour collects when you use dxbdubaicreekharbour.ae, what we do with it, and how to ask us to see, correct or delete it. If anything is unclear, message us on WhatsApp or by email using the details at the end.",
  "lastUpdated": "2027-01-01",
  "sections": [
    {
      "heading": "Who we are",
      "paragraphs": [
        "DXB Creek Harbour is an independent property showcase. It is run by {{company}} ({{licence}}), a Dubai real-estate brokerage at {{address}}, and in this notice \"we\", \"us\" and \"the operator\" mean {{company}}. The broker responsible for your details is {{broker}}.",
        "We are not Emaar Properties PJSC, the developer of the projects shown on this site. Emaar does not own, operate or endorse this site.",
        "The site shows information about Emaar projects in Dubai Creek Harbour: Emaar's own published figures and registered sales and tenancy contracts from Dubai Land Department registration records. This notice is about the personal details we collect from you, not that market information."
      ]
    },
    {
      "heading": "What we collect, and where it comes from",
      "paragraphs": [
        "Enquiry form. When you send an enquiry we ask for your name and your phone or WhatsApp number. You can also give an email address and your country of residence. The form asks which language you prefer, which project interests you, what you are looking for, whether you are buying a home or an investment, how many bedrooms you want, your budget band, your timing, how you plan to pay, and a free-text message. We also record the page you were on and the time you sent the form.",
        "The form has a hidden field that people never see. It exists only to catch automated spam. To stop misuse, we also count how many enquiries each connection sends per day, using a scrambled code made from its IP address rather than the address itself; these counts are deleted after about three days.",
        "FelicityBot, the AI assistant. When you chat with FelicityBot, the messages in that chat and the address of the page you are on are sent to our AI provider so it can write each answer. We do not save the chat. The conversation stays in your browser tab until you close it or start a new chat. To stop misuse, we count how many questions each connection asks per day, using a scrambled code made from its IP address rather than the address itself; these counts are deleted after about three days. If you ask FelicityBot to pass your details to us, it saves your name, phone number, email if you give one, and a short note of what you asked for, as an enquiry, exactly like the enquiry form.",
        "WhatsApp. If you message us on WhatsApp, we receive your number and whatever you write. WhatsApp (Meta) handles the message under its own terms.",
        "Server logs. The company that hosts the website keeps ordinary server logs, including IP addresses, for security and to keep the site running.",
        "Visit statistics. The site counts its own visits, without cookies. For each visit it records the pages you open, how long the site is on your screen and in use, the site or campaign you came from, your country (as our hosting provider reports it from your connection) and whether you use a phone, tablet or computer. If you tap a WhatsApp button, it also records when, which button, on which page and which project its message names; it never sees what you write or send in WhatsApp. If you tap a phone number or an email link, it also records when, on which page and which of the two it was; it does not record the number or address, and it never hears your call or sees your email. It also records the date and time of the visit. A random code made in your browser tab ties one visit's pages together; it is stored with that visit's statistics and is not linked to your other visits. To count people rather than visits, it also stores two codes that change every day, one made from your connection and browser and one from your connection alone, so they cannot follow you from one day to the next; your IP address itself is not stored. Only the operator sees the numbers: as totals, and as a list of WhatsApp button taps with the country, source and device of the visit they came from, which does not say who you are.",
        "Page view counts. Our hosting provider, Vercel, also counts page views for us with its Web Analytics service, without cookies. It records the page address, the website you came from, the time, your approximate location (country, region and city) and your type of device, operating system and browser. It recognises a visit by a code made from the request your browser sends, which it discards after 24 hours, and it stores nothing in your browser."
      ]
    },
    {
      "heading": "Why we use it",
      "paragraphs": [
        "We use your details to answer your enquiry and to follow up about the projects you asked about, in the language you chose.",
        "If you ask us to register your interest with the developer, we pass the details needed for that to the developer. We do not do this unless you ask.",
        "We do not use your details for anything else."
      ]
    },
    {
      "heading": "Who else handles your data",
      "paragraphs": [
        "Four companies handle data on our behalf so the site can work: the hosting provider, the database provider, the email-delivery provider and the AI provider. Each may use your data only to provide its service to us, and none of them may use it for their own marketing.",
        "Hosting provider: runs the website, keeps the server logs and counts page views.",
        "Database provider: a cloud provider stores enquiries and the visit statistics in a database on our behalf. Only the operator can see them, behind a password.",
        "Email-delivery provider: each enquiry is also emailed to the operator through an email-delivery provider.",
        "AI provider: Anthropic processes the messages you send to FelicityBot, on our behalf and under its commercial terms, to write the answers.",
        "One other company receives data directly from you, and handles it under its own terms and privacy rules, which we do not control:",
        "WhatsApp (Meta): messages you send on WhatsApp are handled by WhatsApp under WhatsApp's own terms and privacy policy.",
        "The site's fonts and images are served from this website itself, so no other company receives a request when a page loads."
      ]
    },
    {
      "heading": "We do not sell your data",
      "paragraphs": [
        "We never sell your details and never pass them to anyone for their marketing. The only time your details go to the developer is when you ask us to register your interest in a project."
      ]
    },
    {
      "heading": "Cookies and tracking",
      "paragraphs": [
        "The site sets no cookies. Its own visit statistics use your browser's session storage, which is cleared when you close the tab, instead of cookies. What is kept after that is a note in your browser's local storage of where your latest visit came from (the referring site or campaign tag) and when, so a page you open from it in a new tab is credited to the same site or campaign. Your next visit replaces it, it is never sent to us on its own, and clearing this site's data in your browser removes it.",
        "Your browser also keeps copies of the images, fonts, design files and pages you have opened, so that the site opens faster and its pages can be read offline. They are never sent to us. Our <cookies>Cookies page</cookies> names everything the site keeps in your browser and says how to delete it.",
        "Apart from the visit statistics and FelicityBot's question counts described above, the only technical data collected when you browse is the hosting provider's server logs. FelicityBot keeps your current chat in your browser's session storage, which is cleared when you close the tab; it is not a cookie and is sent to us only as part of your next question. If that changes, we will update this notice."
      ]
    },
    {
      "heading": "How long we keep it",
      "paragraphs": [
        "We keep your enquiry while it is open and for up to 24 months after that, so we can follow up if a project you asked about changes. If you ask us to delete your details sooner, we will.",
        "Messages on WhatsApp are kept under WhatsApp's own terms. Server logs are kept by the hosting provider for its security and operations. Our own visit statistics are deleted after 13 months."
      ]
    },
    {
      "heading": "Your choices and rights",
      "paragraphs": [
        "You can ask us at any time to show you the details we hold about you, correct anything that is wrong, delete your details, or stop contacting you.",
        "Send the request by email or WhatsApp using the contact details below. Tell us which number or email address you used so we can find your enquiry."
      ]
    },
    {
      "heading": "Links to other sites",
      "paragraphs": [
        "Pages on this site link to Emaar's brochures and floor plans (PDFs) and to Google Maps. Those sites have their own terms and privacy rules, which we do not control. Check them before you share anything there.",
        "The footer also links to our other websites. This notice covers this site only."
      ]
    },
    {
      "heading": "Changes to this notice",
      "paragraphs": [
        "We may update this notice when the site changes, for example if we add analytics or a new provider. The date at the top shows when it was last changed."
      ]
    },
    {
      "heading": "Governing law",
      "paragraphs": [
        "This notice is governed by the law of the United Arab Emirates, and the courts of Dubai have jurisdiction over any dispute about it."
      ]
    },
    {
      "heading": "Contact",
      "paragraphs": [
        "WhatsApp: +971 56 352 0611",
        "Email: {{email}}",
        "Operator: {{company}} ({{licence}})",
        "Address: {{address}}"
      ]
    }
  ]
};

export const COOKIES: LegalDoc = {
  "title": "Cookies",
  "intro": "In short: DXB Creek Harbour sets no cookies. This page names the few things the site keeps in your browser instead, what each one is for and how long it stays.",
  "lastUpdated": "2027-01-01",
  "sections": [
    {
      "heading": "Cookies on this site",
      "paragraphs": [
        "Cookies are small text files that a website can store in your browser and read again later. This site sets none: no advertising cookies, no tracking cookies and no cookies from other companies.",
        "What it uses instead is your browser's own storage. The lists below give the name of everything it keeps there."
      ]
    },
    {
      "heading": "Kept until you close the tab",
      "paragraphs": [
        "These are in session storage, which your browser clears when you close the tab."
      ],
      "list": [
        "dxbch-visit: the pages of this visit, the time on them, where you came from, your taps on contact links and a random code, for our own visit statistics. Set when you open the site.",
        "felicitybot:v2: your current chat with FelicityBot, so that it stays on screen while you move between pages.",
        "Names that start with tsr-scroll-restoration: how far down each page you were, so that going back returns you to the same place.",
        "dxbch-healed: a mark that a page was reloaded to repair a broken copy of it, so that this happens only once. Set only if it was needed.",
        "dxbch-code-reload: a mark that a page was reloaded because the site had been updated since you opened it, so that this happens only once. Set only if it was needed."
      ]
    },
    {
      "heading": "Kept after you close the tab",
      "paragraphs": [
        "dxbch-source, in local storage: the site or campaign your latest visit came from, and when, so that a page you open from it in a new tab is counted under the same source. It stays until a later visit replaces it or you delete it.",
        "Copies of the site, in cache storage, under names that start with static- and pages-: the images, fonts and design files you have loaded, so that pages open faster, and a copy of each page you have opened, which is shown only when you are offline. A small helper file in your browser, a service worker, looks after them. They stay until we replace them with a new version, you delete them or your browser clears them, and they are never sent to us.",
        "The private page where our team reads enquiries keeps a few notes of its own in our team's browsers. Visitors do not get them."
      ]
    },
    {
      "heading": "Statistics",
      "paragraphs": [
        "We count visits in two ways, both without cookies. One is our own count, which uses the notes named above. The other is Vercel Web Analytics, a service of our hosting provider, which stores nothing in your browser. Our <privacy>Privacy Notice</privacy> says what each of them records."
      ]
    },
    {
      "heading": "Other companies",
      "paragraphs": [
        "The site shows no advertising from other companies, and its fonts and images come from this website itself. WhatsApp, Google Maps, Emaar's brochures and floor plans, and our other websites are ordinary links. They open only when you tap them, and from then on their own cookie rules apply."
      ]
    },
    {
      "heading": "Why there is no cookie banner",
      "paragraphs": [
        "A cookie banner asks for your permission to set cookies such as advertising cookies. This site sets no cookies, so it does not ask. If that changes, we will update this page."
      ]
    },
    {
      "heading": "How to delete or block them",
      "paragraphs": [
        "Closing the tab removes what is in session storage. To remove the rest, open your browser's settings, find the data stored for dxbdubaicreekharbour.ae and delete it. You can also block storage for this site there. The pages still work without it."
      ]
    }
  ]
};

export const COPYRIGHT: LegalDoc = {
  "title": "Copyright and reports",
  "intro": "In short: if something on DXB Creek Harbour uses your work or your photo without permission, or if a page is wrong, tell us where it is and why. If you are right, we correct it or take it down.",
  "lastUpdated": "2027-01-01",
  "sections": [
    {
      "heading": "What belongs to whom",
      "paragraphs": [
        "The DXB Creek Harbour name, website, software, text and design belong to {{company}} or to those who license them to us. Please do not copy them without asking.",
        "Pictures, renders, floor plans and brochures of projects belong to Emaar or to whoever supplied them, and Emaar's name and logo are its own trademarks. We show them to present the projects."
      ]
    },
    {
      "heading": "How to report something",
      "paragraphs": [
        "Write to <email>{{email}}</email>. Please tell us:"
      ],
      "list": [
        "your name and how we can reach you, or whom you speak for",
        "the address of the page, or a screenshot",
        "what is wrong: your work used without permission, a wrong price or fact, or your personal details",
        "if it is your work, a link to the original or other proof that it is yours",
        "that what you write is true, and that you are the owner or may act for the owner"
      ]
    },
    {
      "heading": "What we do then",
      "paragraphs": [
        "We read every report. If it holds up, we correct the page or take the item down. If something is missing, we ask you for it."
      ]
    },
    {
      "heading": "Your personal details",
      "paragraphs": [
        "If a page shows something about you, our <privacy>Privacy Notice</privacy> explains what you can ask for."
      ]
    },
    {
      "heading": "False reports",
      "paragraphs": [
        "Please report only what you believe is right. Someone who knowingly makes a false report may be liable for the damage it causes."
      ]
    }
  ]
};
