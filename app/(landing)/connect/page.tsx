import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarDays, Mail, QrCode } from "lucide-react";

import { MEET_AND_GROW_URL } from "@/lib/cta-links";
import { createMetadata, siteConfig } from "@/lib/seo";
import { CONTACT_INFO } from "@/lib/social-links";

import { ConnectLandedTracker } from "@/components/connect/ConnectLandedTracker";
import { ConnectNewsletterForm } from "@/components/connect/ConnectNewsletterForm";
import { ConnectSocialsRow } from "@/components/connect/ConnectSocialsRow";
import { FeaturedWorkGrid } from "@/components/connect/FeaturedWorkGrid";
import { RolePathCards } from "@/components/connect/RolePathCards";
import { example, themes } from "./session";
import styles from "./session.module.css";
import { SaveContactButton } from "@/components/connect/SaveContactButton";
import { TrackedBookingLink } from "@/components/connect/TrackedBookingLink";
import { TrackedEmailLink } from "@/components/connect/TrackedEmailLink";

const SITE_URL = siteConfig.url;
const CONNECT_URL = `${SITE_URL}/connect`;

function ConnectJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
          {
            "@type": "ListItem",
            position: 2,
            name: "Connect",
            item: CONNECT_URL,
          },
        ],
      },
      {
        "@type": "WebPage",
        name: "Connect with Frank Riemer",
        description:
          "Private AI, business and creative strategy with Frank Riemer. Bring a project to a 45-minute working session. Proposed fee €300. Request a time by email.",
        url: CONNECT_URL,
        mainEntity: {
          "@type": "Person",
          name: "Frank Riemer",
          jobTitle: "AI Architect",
          url: SITE_URL,
        },
        isPartOf: { "@type": "WebSite", name: "FrankX", url: SITE_URL },
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export const metadata: Metadata = createMetadata({
  title: "Private Sessions with Frank Riemer",
  description:
    "Private AI, business and creative strategy with Frank Riemer. Bring a project to a 45-minute working session. Proposed fee €300. Request a time by email.",
  path: "/connect",
  keywords: [
    "frank riemer",
    "ai architect",
    "frankx",
    "enterprise ai architecture",
    "agent systems",
    "ai partnerships",
    "university ai workshops",
    "ai workshop speaker",
  ],
});

export default function ConnectPage() {
  const emailHref = `mailto:${CONTACT_INFO.email.primary}?subject=${encodeURIComponent(
    "A serious AI question for Frank",
  )}`;

  const requestHref = `mailto:${CONTACT_INFO.email.primary}?subject=${encodeURIComponent(
    "Private session with Frank Riemer (45 minutes)",
  )}&body=${encodeURIComponent(
    [
      "Hi Frank,",
      "",
      "Here’s what I’m building (no confidential details):",
      "The decision I’d like to make:",
      "Times that work for me, including time zone:",
      "",
      "Please let me know whether this is a fit.",
    ].join("\r\n"),
  )}`;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f3efe6] text-[#171915] selection:bg-[#2157d5] selection:text-white">
      <ConnectJsonLd />
      <Suspense fallback={null}>
        <ConnectLandedTracker />
      </Suspense>

      <section className={styles.session} aria-labelledby="session-title">
        <div className={styles.spread}>
          <div className={styles.invitation}>
            <p className={styles.label}>Private Sessions with Frank Riemer</p>
            <h1 id="session-title">
              Architect your <em>next move.</em>
            </h1>
            <p className={styles.intro}>
              Bring me the project you want to move forward. We’ll decide where
              AI could help, who you need alongside you and what to test first.
            </p>
            <p className={styles.terms}>
              45 minutes <span>Proposed fee €300</span>
            </p>
            <TrackedEmailLink
              href={requestHref}
              source="connect_hero"
              className={styles.request}
            >
              Request a private session <ArrowRight size={19} aria-hidden />
            </TrackedEmailLink>
            <p className={styles.note}>
              Opens an email draft to {CONTACT_INFO.email.primary}.<br />
              We’ll agree on a time and fee before you pay.
            </p>
          </div>
          <figure>
            <div className={styles.portrait}>
              <Image
                src="/images/portraits/frank-presenting-oracle-2025.jpg"
                alt="Frank Riemer speaking about AI agents at Oracle in 2025"
                fill
                priority
                sizes="(max-width: 899px) 118vw, 72vw"
              />
            </div>
            <figcaption>
              Frank Riemer <span>On stage at Oracle, 2025</span>
            </figcaption>
          </figure>
        </div>

        <div className={styles.chapter}>
          <div>
            <p className={styles.label}>Inside the session</p>
            <h2>What would you love to build?</h2>
            <p className={styles.body}>
              I’m curious what you’d try with the right intelligence, technology
              and people around you. Here are six places we could start.
            </p>
          </div>
          <div>
            {themes.map(([title, detail], index) => (
              <details key={title}>
                <summary>
                  <span aria-hidden>0{index + 1}</span>
                  {title}
                </summary>
                <p>{detail}</p>
              </details>
            ))}
          </div>
        </div>

        <div className={styles.chapter}>
          <div>
            <p className={styles.label}>One to one</p>
            <h2>What you take away</h2>
          </div>
          <div className={styles.process}>
            <p>
              <strong>Before we meet</strong>Send a few lines about your project
              and the decision you’re facing. Leave out confidential details.
              I’ll review your brief and prepare options.
            </p>
            <p>
              <strong>Our 45 minutes</strong>We’ll work through the tradeoffs
              together, choose a direction and design a first test you can run
              yourself.
            </p>
            <p>
              <strong>Afterwards</strong>I’ll email my recommendations and one
              AI skill, workflow or blueprint I’ve tested for your project and
              cleared for your use. Implementation and ongoing support are
              separate.
            </p>
            <details>
              <summary>Try a sample workflow</summary>
              <p className={styles.example}>{example}</p>
              <a
                download="FrankX-follow-up.txt"
                href={`data:text/plain;charset=utf-8,${encodeURIComponent(example)}`}
              >
                Download the example (.txt)
              </a>
            </details>
            <details>
              <summary>Scheduling and changes</summary>
              <p>
                Your email starts a conversation. It doesn’t reserve a time or
                trigger a charge. I’ll send the available times and cancellation
                terms before you decide. Reply to that email to request a change
                or cancellation.
              </p>
            </details>
          </div>
        </div>

        <aside className={styles.signature}>
          <p>Music in my soul. Magic on my mind.</p>
          <p>
            Unlocking human imagination for a better age of superintelligence.
          </p>
          <div>
            I’m an AI architect and musician in Amsterdam. I worked in Oracle’s
            EMEA AI Center of Excellence and I’m an Impact Fellow at REC Impact,
            University of Amsterdam. <Link href="/about">More about me</Link>
          </div>
          <nav aria-label="Explore my work">
            <Link href="/workshops/ai-music-masterclass">
              AI music masterclass
            </Link>
            <Link href="/partnerships/universities/source-check">
              University teaching example
            </Link>
            <a href="https://starlightintelligence.academy/events">
              Starlight Academy experiences
            </a>
            <Link href="/community">FrankX community</Link>
          </nav>
        </aside>
      </section>

      <section className="bg-[#171915] px-5 py-8 text-[#f3efe6] sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-[1380px] gap-7 sm:grid-cols-3 sm:gap-8">
          <Link
            href="/agents?from=connect"
            className="group border-l border-white/25 pl-4"
          >
            <p className="text-3xl font-medium tracking-[-0.04em]">
              Agent catalog
            </p>
            <p className="mt-1 text-sm leading-6 text-white/65 group-hover:text-white">
              explore the roles and instructions
            </p>
          </Link>
          <Link
            href="/ai-architecture"
            className="group border-l border-white/25 pl-4"
          >
            <p className="text-3xl font-medium tracking-[-0.04em]">
              AI architecture field guide
            </p>
            <p className="mt-1 text-sm leading-6 text-white/65 group-hover:text-white">
              architecture decisions, constraints, and evidence
            </p>
          </Link>
          <Link href="/music" className="group border-l border-white/25 pl-4">
            <p className="text-3xl font-medium tracking-[-0.04em]">Music lab</p>
            <p className="mt-1 text-sm leading-6 text-white/65 group-hover:text-white">
              music experiments in a long-running creative practice
            </p>
          </Link>
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1380px] gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <p className="text-sm font-semibold text-[#2157d5]">
              Start with your situation
            </p>
            <h2 className="mt-4 max-w-md text-4xl font-medium leading-[1.02] tracking-[-0.045em] text-[#171915] sm:text-5xl">
              Four useful ways into the work.
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-[#555950]">
              Choose the question closest to yours and inspect the work before
              you decide whether to start a conversation.
            </p>
          </div>
          <RolePathCards />
        </div>
      </section>

      <section
        id="university-workshops"
        className="scroll-mt-24 border-y border-[#171915]/15 bg-[#171915] px-5 py-20 text-[#f3efe6] sm:px-8 sm:py-24 lg:px-12 lg:py-28"
      >
        <div className="mx-auto grid max-w-[1380px] gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-20">
          <figure>
            <div className="relative aspect-[4/3] overflow-hidden bg-[#292b26]">
              <Image
                src="/images/oracle-events/oracle-workshop-P1081706.jpg"
                alt="Frank Riemer facilitating an applied workshop in front of a flip chart"
                fill
                sizes="(max-width: 1023px) 100vw, 55vw"
                className="object-cover object-center saturate-[0.78] contrast-[1.04]"
              />
              <span className="absolute bottom-0 right-0 bg-[#2157d5] px-4 py-2 text-xs font-semibold text-white">
                Room note 01
              </span>
            </div>
            <figcaption className="mt-3 flex flex-col gap-1 text-xs leading-5 text-white/75 sm:flex-row sm:justify-between">
              <span>Facilitating an applied workshop, 2025.</span>
              <span className="sm:text-right">
                Former Oracle role · no current endorsement implied
              </span>
            </figcaption>
          </figure>

          <div>
            <p className="text-sm font-semibold text-[#8fb0ff]">
              Universities and learning communities
            </p>
            <h2 className="mt-4 max-w-2xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-5xl">
              What would your students love to build?
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/[0.68] sm:text-lg sm:leading-8">
              For a talk, masterclass or hands-on workshop, tell me who’s coming
              and what you’d like them to make. We’ll shape the session around
              that.
            </p>

            <div className="mt-8 grid gap-3 border-y border-white/[0.18] py-5 text-sm text-white/[0.68] sm:grid-cols-3">
              <span>In person</span>
              <span>Virtual</span>
              <span>Hybrid</span>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <TrackedBookingLink
                href={MEET_AND_GROW_URL}
                className="group inline-flex min-h-12 items-center justify-center gap-3 bg-[#f3efe6] px-6 py-3.5 text-sm font-semibold text-[#171915] transition-colors hover:bg-[#8fb0ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb0ff] focus-visible:ring-offset-4 focus-visible:ring-offset-[#171915]"
              >
                <CalendarDays className="h-4 w-4" aria-hidden />
                Meet &amp; Grow · Free networking call
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  aria-hidden
                />
              </TrackedBookingLink>
              <Link
                href="/workshops"
                className="inline-flex min-h-12 items-center justify-center px-4 text-sm font-semibold text-white underline decoration-white/30 underline-offset-4 transition-colors hover:text-[#8fb0ff] hover:decoration-[#8fb0ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8fb0ff]"
              >
                Explore workshops
              </Link>
            </div>

            <p className="mt-5 text-xs leading-5 text-white/75">
              Use Meet &amp; Grow for introductions or to discuss a workshop.
              For private strategy work, request a session by email above.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-[#171915]/15 bg-[#ebe3d4] px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1380px]">
          <div className="grid gap-8 border-b border-[#171915]/20 pb-10 lg:grid-cols-[1fr_1fr] lg:items-end">
            <h2 className="max-w-xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] text-[#171915] sm:text-5xl">
              A closer look at my work.
            </h2>
            <p className="max-w-xl text-base leading-7 text-[#555950] lg:justify-self-end">
              Explore the architecture notes and creative projects behind my
              sessions.
            </p>
          </div>
          <FeaturedWorkGrid />
        </div>
      </section>

      <section className="px-5 py-20 sm:px-8 sm:py-24 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1380px] gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-start lg:gap-20">
          <div>
            <p className="text-sm font-semibold text-[#2157d5]">
              Stay close to the work
            </p>
            <h2 className="mt-4 max-w-2xl text-4xl font-medium leading-[1.02] tracking-[-0.045em] text-[#171915] sm:text-5xl">
              Field notes for people building with AI.
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-[#555950]">
              Occasional notes on architecture, agent workflows, and what
              survives contact with real constraints.
            </p>
            <div className="mt-9">
              <ConnectSocialsRow />
            </div>
          </div>
          <ConnectNewsletterForm />
        </div>
      </section>

      <section className="border-t border-[#171915]/15 px-5 py-12 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-2xl font-medium tracking-[-0.035em] text-[#171915]">
              For other questions, email me directly.
            </p>
            <TrackedEmailLink
              href={emailHref}
              source="connect_footer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#2157d5] underline decoration-[#2157d5]/35 underline-offset-4 hover:decoration-[#2157d5]"
            >
              <Mail className="h-4 w-4" aria-hidden />
              {CONTACT_INFO.email.primary}
            </TrackedEmailLink>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[#555950]">
            <SaveContactButton variant="paper" />
            <Link
              href="/media-kit"
              className="hover:text-[#171915] hover:underline"
            >
              Media kit
            </Link>
            <Link
              href="/connect/qr"
              className="inline-flex items-center gap-1.5 hover:text-[#171915] hover:underline"
            >
              <QrCode className="h-4 w-4" aria-hidden />
              QR contact card
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
