import s from './reader.module.css'

export const metadata = {
  title: 'Agentic Architecture Field Guide | FrankX',
  description:
    'Try a record label’s release decision, run a local support agent and hand another engineer a reviewable design.',
  alternates: {
    canonical: 'https://www.frankx.ai/ai-architecture/field-guide',
  },
  robots: { index: false, follow: true },
}

const source =
  'https://github.com/AI-Architect-Studio/agentic-architecture-field-guide/blob/main/'
const reading = [
  [
    'Runtime decision matrix',
    'Choose where the agent runs and how you’ll control it.',
    'docs/runtime-decision-matrix.md',
  ],
  [
    'Four reference architectures',
    'Compare a founder’s workstation, a chat-controlled fleet, a research team and a cloud product.',
    'docs/reference-architectures.md',
  ],
  [
    'The six o’clock release',
    'Decide who can publish a song announcement when the cover changes.',
    'workbench/release-desk.html',
  ],
  [
    'Architecture proof kit',
    'Record the alternative you ruled out and how to roll back.',
    'docs/architecture-proof-kit.md',
  ],
  [
    'Client delivery lab',
    'Run a support agent against synthetic cases and inspect every attempt.',
    'docs/labs/client-delivery-lab.md',
  ],
]
const notes = [
  [
    'A',
    'Artist note',
    'The artist approves the audio at 15:10. The note names the recording only.',
  ],
  [
    'B',
    'Image log',
    'The art director marked cover 02 for review. The scheduler still holds cover 01.',
  ],
  [
    'C',
    'Release desk',
    'The label editor owns the schedule. Drafting and issuing the announcement are separate permissions.',
  ],
]

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M3 13 13 3M3 3h10v10" />
    </svg>
  )
}

function Cover() {
  return (
    <div className={s.stage} aria-hidden="true">
      <div className={s.book}>
        <small>AI Architect Studio</small>
        <div>
          Agentic
          <br />
          Architecture
          <br />
          <i>Field Guide</i>
        </div>
        <svg viewBox="0 0 300 230" fill="none">
          {Array.from({ length: 42 }, (_, i) => (
            <g
              key={i}
              transform={`translate(150 ${61 + i * 2.6}) scale(1 .42) rotate(${i * 1.95})`}
            >
              <rect
                x="-96"
                y="-96"
                width="192"
                height="192"
                rx="14"
                stroke={i === 25 ? '#ff8c56' : '#afe7cf'}
                strokeWidth={i === 25 ? 5 : 1.35}
              />
            </g>
          ))}
        </svg>
        <small>Client Delivery Kit</small>
      </div>
    </div>
  )
}

export default function Guide() {
  return (
    <main className={s.reader}>
      <div className={s.frame}>
        <header className={s.hero}>
          <div>
            <small>FrankX &nbsp; / &nbsp; AI Architecture</small>
            <h1>
              Agentic
              <br />
              Architecture
              <br />
              <i>Field Guide</i>
            </h1>
            <p>
              What would you let an AI agent publish on your behalf? Start with
              a record label eight minutes from launch. Then write a rule
              another engineer can put to the test.
            </p>
            <a className={s.cta} href={source + 'START-HERE.md'}>
              Open the free kit <Arrow />
            </a>
            <div className={s.caption}>
              Free on GitHub · MIT license · No sign-up
            </div>
          </div>
          <Cover />
        </header>
        <section className={s.spread}>
          <div>
            <small>01 &nbsp; / &nbsp; From the workbench</small>
            <h2>
              The six o’clock
              <br />
              <i>release.</i>
            </h2>
            <p>
              A two-person record label has a launch booked for 18:00. Its
              assistant can prepare an announcement in seconds. You have to
              decide what it may actually do.
            </p>
            <p className={s.caption}>
              Fictional exercise · Excerpt from the Client Delivery Kit
            </p>
          </div>
          <div className={s.paper}>
            {notes.map(([letter, name, body]) => (
              <div key={letter}>
                <small>
                  {letter} &nbsp; / &nbsp; {name}
                </small>
                <p>{body}</p>
              </div>
            ))}
            <h3>What goes out at six?</h3>
            <details>
              <summary>Read the 17:52 update</summary>
              <p>
                The editor approved cover 02 at 17:49. Three minutes later the
                distribution queue replaced it with cover 03. The release time
                stayed the same.
              </p>
              <details>
                <summary>Compare your decision</summary>
                <p>
                  The assistant drafts against pinned inputs. A recorded editor
                  decision binds the exact version to its destination. A
                  mismatch holds the announcement for manual review.
                </p>
              </details>
            </details>
          </div>
        </section>
        <section className={s.spread}>
          <div>
            <small>02 &nbsp; / &nbsp; Inside the guide</small>
            <h2>
              Reading <i>order</i>
            </h2>
            <p>
              Download the repository from GitHub and open{' '}
              <code>workbench/index.html</code> in a desktop browser. Save your
              decisions as JSON or hand them over in Markdown.
            </p>
          </div>
          <ol>
            {reading.map(([name, detail, path], i) => (
              <li key={path}>
                <a href={source + path}>
                  <small>0{i + 1}</small>
                  <div>
                    <strong>{name}</strong>
                    <p>{detail}</p>
                  </div>
                  <Arrow />
                </a>
              </li>
            ))}
          </ol>
        </section>
        <section className={s.spread}>
          <div>
            <small>03 &nbsp; / &nbsp; Lab excerpt</small>
            <h2>
              Keep the <i>retry.</i>
            </h2>
            <p>
              In the support lab, ten cases produce eleven attempts. One request
              times out and succeeds on the second try. Would you release the
              agent?
            </p>
            <p className={s.caption}>
              Local simulation · Node.js 22 or later · No model or API key
            </p>
          </div>
          <div className={s.paper}>
            <small>Client delivery lab &nbsp; / &nbsp; § 1</small>
            <blockquote>
              “Open the files in an editor. Find the timeout case&apos;s failed
              attempt and subsequent retry. Confirm both remain in the packet.”
            </blockquote>
            <details>
              <summary>Check the lab result</summary>
              <p>
                The evaluator returns exit code 2. Keep the release on hold. The
                report retains the timeout, flags a forbidden tool request that
                the runtime blocked and leaves total cost unknown.
              </p>
            </details>
          </div>
        </section>
        <footer>
          <h3>Access and licensing</h3>
          <p>
            The source kit is free. Keep the{' '}
            <a href={source + 'LICENSE'}>MIT copyright and license notice</a>{' '}
            with copies. Hosting, certification and paid support are outside the
            kit.
          </p>
          <p>
            The{' '}
            <a href="https://whop.com/starlight-intelligence/agentic-architecture-field-guide/">
              Whop waitlist
            </a>{' '}
            is for release news only. It delivers no files or Circle access.
            There’s no paid edition for sale here.
          </p>
          <details>
            <summary>Source license</summary>
            <p>MIT License</p>
            <p>Copyright (c) 2026 Frank XAI</p>
            <p>
              Permission is hereby granted, free of charge, to any person
              obtaining a copy of this software and associated documentation
              files (the &quot;Software&quot;), to deal in the Software without
              restriction, including without limitation the rights to use, copy,
              modify, merge, publish, distribute, sublicense, and/or sell copies
              of the Software, and to permit persons to whom the Software is
              furnished to do so, subject to the following conditions:
            </p>
            <p>
              The above copyright notice and this permission notice shall be
              included in all copies or substantial portions of the Software.
            </p>
            <p>
              THE SOFTWARE IS PROVIDED &quot;AS IS&quot;, WITHOUT WARRANTY OF
              ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
              WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE
              AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT
              HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
              WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
              OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
              DEALINGS IN THE SOFTWARE.
            </p>
          </details>
        </footer>
      </div>
    </main>
  )
}
