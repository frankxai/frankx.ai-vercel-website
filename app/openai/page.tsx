import Image from 'next/image'
import Link from 'next/link'
import { ArchitectureStudio } from './_components/ArchitectureStudio'
import { ACOS_LAYERS, ADOPTION, CAREER, DELIVERY, PRACTICE, PRODUCT_FIT, PROJECTS, type Project } from './_data/portfolio'
import portrait from '@/public/images/portraits/frank-presenting-oracle-2025.jpg'
import livingUi from '@/public/images/openai/living-ui-sdk.webp'
import motionRepository from '@/public/images/openai/motion-skills-repository.webp'
import codexFinding from '@/public/images/openai/codex-review-finding.webp'

const EMAIL = 'frank@starlightintelligence.ai'
const PULL_REQUEST = 'https://github.com/frankxai/frankx.ai-vercel-website/pull/1573'

function ProjectText({ project }: { project: Project }) {
  return (
    <div className="oa-project-text">
      <h3>{project.name}</h3>
      <p className="oa-lead">{project.line}</p>
      <dl>{project.facts.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
      {project.href.startsWith('/') ? <Link href={project.href}>{project.linkLabel}</Link> : <a href={project.href}>{project.linkLabel}</a>}
    </div>
  )
}

export default function PortfolioPage() {
  return (
    <>
      <section className="oa-hero" aria-labelledby="oa-name">
        <div className="oa-hero-photo">
          <Image src={portrait} alt="Frank Riemer speaking with a microphone, beside a slide about the shift from AI models to agents" priority placeholder="blur" sizes="(max-width: 900px) 100vw, 64vw" />
        </div>
        <div className="oa-wrap">
          <div className="oa-hero-text">
            <h1 id="oa-name">Frank Riemer</h1>
            <p className="oa-title">AI Architect and founder, Amsterdam</p>
            <p className="oa-hero-lead">I spent five years with enterprise customers at Oracle, first selling cloud and then designing AI systems. Today I build agent tools at Starlight Intelligence.</p>
            <div className="oa-actions">
              <a className="oa-cta" href="#work">See selected work</a>
              <a href="https://github.com/frankxai">GitHub</a>
              <a href={`mailto:${EMAIL}`}>Email Frank</a>
            </div>
          </div>
        </div>
        <p className="oa-hero-caption">Speaking about AI agents at an Oracle session, 2025</p>
      </section>

      <section className="oa-section" id="experience">
        <div className="oa-wrap">
          <h2>I learned the business side before I designed the systems</h2>
          <ol className="oa-career">
            {CAREER.map(item => (
              <li key={item.years}><p>{item.years}</p><h3>{item.role}</h3><p className="oa-place">{item.place}</p><p>{item.text}</p></li>
            ))}
          </ol>
          <div className="oa-practice">
            <div>
              <h3>What I worked on as an AI Architect at Oracle</h3>
              <p>Customer names and results stay confidential. Beside each topic is the question I would open with.</p>
            </div>
            <dl>{PRACTICE.map(item => <div key={item.topic}><dt>{item.topic}</dt><dd>{item.question}</dd></div>)}</dl>
          </div>
        </div>
      </section>

      <section className="oa-section" id="work">
        <div className="oa-wrap">
          <h2>Selected engineering work</h2>

          <article className="oa-project oa-project-wide">
            <ProjectText project={PROJECTS.acos} />
            <figure>
              <div className="oa-layers">
                <p>A person starts a task in Codex, Claude Code or Grok</p>
                {ACOS_LAYERS.map(layer => <div key={layer.name}><strong>{layer.count}</strong><b>{layer.name}</b><span>{layer.text}</span></div>)}
                <p>A checked result, ready for review</p>
              </div>
              <figcaption>Structure and counts from the public README, 29 December 2026. The catalogue includes adapted open-source skills.</figcaption>
            </figure>
          </article>

          <article className="oa-project oa-project-flip">
            <ProjectText project={PROJECTS.lab} />
            <figure>
              <Image src={livingUi} alt="Living UI component with green orbital lines, three presets and a pause button" sizes="(max-width: 900px) 100vw, 54vw" />
              <figcaption>A 3D component from the Living UI SDK, running in the browser</figcaption>
            </figure>
          </article>

          <article className="oa-project">
            <ProjectText project={PROJECTS.motion} />
            <figure>
              <Image src={motionRepository} alt="GitHub page of the motion design skills repository with 379 stars and 92 forks" sizes="(max-width: 900px) 100vw, 54vw" />
              <figcaption>The public repository on 29 December 2026</figcaption>
            </figure>
          </article>

          <article className="oa-hackathon">
            <h3>Starlight Mission Control and Cerebrum Atlas</h3>
            <p>Two prototypes from the Supabase and Claude hackathon in Amsterdam in 2026, where I won a challenge. Mission Control shows what several agents are doing and where a person must step in. I wrote about both in a <a href="https://www.linkedin.com/feed/update/urn:li:activity:7524209344381485058/">public recap</a>. The code is not public.</p>
          </article>
        </div>
      </section>

      <section className="oa-section oa-section-deep" id="architecture">
        <div className="oa-wrap">
          <h2>Three enterprise architectures you can inspect</h2>
          <p className="oa-lead">Choose a scenario and select any step. Then look at the same design as a business owner, a security team or finance would. These are illustrative reference designs and do not describe a customer.</p>
          <ArchitectureStudio />
          <p className="oa-more">For a deeper look at telecom, payments, banking and high-tech, <Link href="/openai/blueprints">open the industry blueprints</Link>.</p>
        </div>
      </section>

      <section className="oa-section" id="adoption">
        <div className="oa-wrap">
          <h2>From the first conversation to the next team</h2>
          <p className="oa-lead">The Account Director leads the commercial relationship. I stay responsible for the technical result, together with the customer&apos;s engineers.</p>
          <ol className="oa-adoption">{ADOPTION.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>

          <table className="oa-table">
            <caption>Three products that support each other</caption>
            <thead><tr><th scope="col">Product</th><th scope="col">Where I would start</th><th scope="col">Sign that it works</th><th scope="col">What it opens</th></tr></thead>
            <tbody>{PRODUCT_FIT.map(item => <tr key={item.name}><th scope="row">{item.name}</th><td data-label="Start">{item.first}</td><td data-label="Sign">{item.signal}</td><td data-label="Opens">{item.next}</td></tr>)}</tbody>
          </table>

          <div className="oa-feedback">
            <h3>What customers teach the product teams</h3>
            <p>A useful report contains a case that can be repeated, the number of customers affected, the workaround in use and what it costs them. I would collect these from tests and failed pilots, remove customer data, and bring them to Product, Engineering and Research as examples they can run.</p>
            <Link href="/openai/playbook">Read my plan for the first 90 days in an account</Link>
          </div>
        </div>
      </section>

      <section className="oa-section oa-section-deep" id="codex">
        <div className="oa-wrap">
          <h2>How this page was built, reviewed and rejected once</h2>
          <p className="oa-lead">I let one provider&apos;s agent write and another provider&apos;s agent review, so the author does not check its own work. This page is the example.</p>
          <div className="oa-delivery">
            <ol>{DELIVERY.map(([name, text]) => <li key={name}><h3>{name}</h3><p>{text}</p></li>)}</ol>
            <figure>
              <Image src={codexFinding} alt="Codex review comment: the page hides the search window but the keyboard shortcut still opens it, so the page appears frozen" sizes="(max-width: 900px) 100vw, 40vw" />
              <figcaption>One of the four findings. Every test had passed, and a reader pressing Ctrl+K would still have been stuck.</figcaption>
            </figure>
          </div>
          <div className="oa-actions">
            <a href={PULL_REQUEST}>Read the pull request</a>
            <Link href="/blog/graph-engineering-openai-codex">Read my guide to delivery with Codex</Link>
          </div>
        </div>
      </section>

      <section className="oa-section oa-close" id="contact">
        <div className="oa-wrap">
          <h2>Why I want to do this work</h2>
          <div>
            <p>I believe a small group with good judgment can now attempt work that used to need a large organisation. It is why I started a company. It is also why the largest organisations interest me, because that is where most people will meet this technology at work.</p>
            <p>Whether it makes them more creative depends on ordinary decisions: which task is chosen, who may stop the system, who checks the result, and whether the people doing the work were asked.</p>
            <p>OpenAI&apos;s mission is to ensure that artificial general intelligence benefits all of humanity. I would like to help with the part that happens inside companies, one team at a time.</p>
            <div className="oa-actions">
              <a className="oa-cta" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <a href="https://www.linkedin.com/in/frank-x-riemer/">LinkedIn</a>
              <a href="https://github.com/frankxai">GitHub</a>
            </div>
          </div>
          <p className="oa-note">German, English and conversational Dutch. This is an independent personal site, not affiliated with or endorsed by OpenAI or Oracle. Product details follow OpenAI documentation read on 29 December 2026. Product names and marks belong to their owners.</p>
        </div>
      </section>
    </>
  )
}
