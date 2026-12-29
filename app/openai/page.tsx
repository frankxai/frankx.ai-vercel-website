import Image from 'next/image'
import Link from 'next/link'
import { BlueprintExplorer } from './_components/BlueprintExplorer'
import portrait from '@/public/images/portraits/frank-presenting-oracle-2025.jpg'

const EXPERIENCE = [
  ['Founder and AI Architect, Starlight Intelligence', '2026 to now', 'I build AI applications, developer tools and open-source agent skills, and design AI systems with business and technical leaders.'],
  ['AI Architect, Oracle EMEA AI Center of Excellence', '2024 to 2026', 'I advised European automotive, telecom and life sciences enterprises, from executive discovery to architecture and working prototypes. I also helped train new architects and partners.'],
  ['AI Account Manager Lead, Oracle', '2023 to 2024', 'I worked with German AI companies on GPU infrastructure, cloud architecture and their first generative AI products. This is where I learned the commercial side of a technical account.'],
  ['Account Manager, Oracle', '2021 to 2023', 'I brought German startups and mid-sized companies onto Oracle Cloud, and received the Oracle Innovation Award in 2021.'],
]

export default function OverviewPage() {
  return (
    <>
      <section className="oa-wrap">
        <div className="oa-hero">
          <div>
            <h1>AI architecture for large European enterprises</h1>
            <p className="oa-lead">
              I am Frank Riemer. I spent five years with enterprise customers at Oracle in Amsterdam, most recently as an AI
              Architect. This site shows how I would design, test and introduce OpenAI products in three kinds of company.
            </p>
            <div className="oa-actions">
              <a className="oa-cta" href="#design">See the designs</a>
              <Link href="/openai/playbook">Read the 90-day plan</Link>
            </div>
            <dl className="oa-facts">
              <div><dt>Role</dt><dd>Applied AI Architect, Large Enterprise</dd></div>
              <div><dt>Based in</dt><dd>Amsterdam</dd></div>
              <div><dt>Languages</dt><dd>German, English, conversational Dutch</dd></div>
            </dl>
          </div>
          <figure>
            <Image
              src={portrait} priority placeholder="blur" sizes="(max-width: 1000px) 100vw, 42vw"
              alt="Frank Riemer on stage with a microphone, beside a slide about the move from chatbots to AI agents"
            />
            <figcaption>Speaking about AI agents at an Oracle session, 2025</figcaption>
          </figure>
        </div>
      </section>

      <section className="oa-section" id="design">
        <div className="oa-wrap">
          <h2>Three companies, three different designs</h2>
          <p className="oa-lead">Choose an industry, then select any part. You will see why it is there, what I would aim for, how it is protected and which test it must pass.</p>
          <BlueprintExplorer />
        </div>
      </section>

      <section className="oa-section">
        <div className="oa-wrap">
          <h2>What stays the same in all three</h2>
          <div className="oa-rows">
            <div><h3>The model proposes, the customer&apos;s systems decide</h3><p>Prices, access rights, refunds and network changes stay in ordinary code or with a named person. A better model makes the proposals better. It does not receive more authority by default.</p></div>
            <div><h3>The test set comes before the application</h3><p>I collect real cases with the people who do the work, including the ones that go wrong. This tells us early whether the idea is worth building, and later whether a new model is an improvement.</p></div>
            <div><h3>Residency and retention are settled first</h3><p>They decide which OpenAI features are available. A bank with zero retention gets a different design from a travel company, even when both ask for the same assistant.</p></div>
          </div>
        </div>
      </section>

      <section className="oa-section">
        <div className="oa-wrap">
          <h2>Where this experience comes from</h2>
          <div className="oa-rows">
            {EXPERIENCE.map(([role, years, text]) => (
              <div key={role}><div><h3>{role}</h3><p className="oa-small">{years}</p></div><p>{text}</p></div>
            ))}
          </div>
          <p className="oa-small" style={{ marginTop: 18 }}>Customer names and project details stay confidential. References are available on request.</p>
          <div className="oa-doors">
            <Link href="/openai/blueprints"><h3>Blueprints</h3><p>The designs in full, a comparison of four OpenAI products, and the platform limits behind the choices.</p><span>Open the blueprints</span></Link>
            <Link href="/openai/playbook"><h3>90-day plan</h3><p>What I do with an Account Director, phase by phase, and a tool to sort a new use case.</p><span>Open the plan</span></Link>
            <Link href="/openai/systems"><h3>Systems</h3><p>Open-source work, a multi-agent engineering process and code you can copy.</p><span>See the work</span></Link>
          </div>
        </div>
      </section>
    </>
  )
}
