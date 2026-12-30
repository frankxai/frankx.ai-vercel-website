import type { Funnel } from './config.js'
import { enquiry, openOffers, recommend, type Proposal } from './recommend.js'

const escape = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
/** JSON inside a script tag must not be able to close it. */
const inScript = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c')
const lower = (value: string) => value.charAt(0).toLowerCase() + value.slice(1)

const STYLE = (color: string) => `
:root{--brand:${color};--ink:#151815;--soft:#4c524c;--line:#d9d6cc;--paper:#fbfaf6;color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:1.0625rem/1.65 system-ui,sans-serif}
main{max-width:72rem;margin:auto;padding:clamp(3rem,8vw,7rem) 1.25rem}
h1{max-width:16ch;margin:0;font-size:clamp(2.5rem,7vw,4.75rem);line-height:1.02;letter-spacing:-.045em;text-wrap:balance}
h2{margin:0;font-size:clamp(1.75rem,4vw,2.5rem);line-height:1.1;letter-spacing:-.03em;text-wrap:balance}
h3{margin:0;font-size:1.25rem}p{max-width:62ch;margin:.75rem 0 0}.soft{color:var(--soft)}
section{margin-top:clamp(3.5rem,8vw,6rem);padding-top:clamp(2rem,5vw,3.5rem);border-top:1px solid var(--line)}
.lead{font-size:1.2rem}.free{margin-top:2.5rem}
.button{display:inline-flex;align-items:center;min-height:3rem;margin-top:1.25rem;padding:.5rem 1.5rem;border-radius:99px;background:var(--brand);color:#fff;font-weight:650;text-decoration:none}
.button:hover{filter:brightness(.88)}a{color:var(--brand);text-underline-offset:.2em}
:focus-visible{outline:3px solid var(--brand);outline-offset:3px}
.guide{display:grid;gap:2.5rem;margin-top:2rem}
fieldset{margin:0 0 2rem;padding:0;border:0}legend{padding:0;font-weight:650;font-size:1.125rem}
label{display:flex;gap:.9rem;align-items:center;min-height:3.5rem;margin-top:.6rem;padding:.75rem 1.1rem;border:1px solid var(--line);border-radius:1rem;background:#fff;cursor:pointer}
label:hover{border-color:var(--ink)}label:has(:checked){border-color:var(--brand);box-shadow:inset 0 0 0 1px var(--brand)}
label:has(:focus-visible){outline:3px solid var(--brand);outline-offset:3px}input{width:1.2rem;height:1.2rem;accent-color:var(--brand);outline:0}
article{padding:clamp(1.5rem,4vw,2.5rem);border:1px solid var(--line);border-radius:1.5rem;background:#fff;scroll-margin-top:1rem}
article+article{margin-top:1.25rem}.price{font-size:1.5rem;font-weight:700;letter-spacing:-.02em}ul{margin:.75rem 0 0;padding-left:1.2rem}
.later{margin-top:1.75rem;padding-top:1.25rem;border-top:1px solid var(--line)}
[hidden]{display:none!important}
@media(min-width:60rem){.js .guide{grid-template-columns:.85fr 1.15fr;gap:4rem}.js .results{position:sticky;top:2rem;align-self:start}}
`

const SCRIPT = `
document.documentElement.classList.add('js');
const form=document.querySelector('form'),cards=[...document.querySelectorAll('[data-answer]')],sets=[...document.querySelectorAll('[data-path]')],hint=document.querySelector('.hint');
form.hidden=false;hint.hidden=false;
const show=()=>{const data=new FormData(form),path=data.get('path'),answer=data.get('answer');
sets.forEach(s=>{const on=s.dataset.path===path;s.hidden=!on;s.disabled=!on});
let open=null;cards.forEach(c=>{c.hidden=c.dataset.answer!==answer;if(!c.hidden)open=c});hint.hidden=!!open;return open};
form.addEventListener('change',e=>{if(e.target.name==='path')form.querySelectorAll('[name=answer]').forEach(i=>i.checked=false);
const open=show();if(open&&matchMedia('(max-width:59.99rem)').matches)open.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
form.addEventListener('submit',e=>e.preventDefault());show();
`

function card(funnel: Funnel, proposal: Proposal, situation: string) {
  const { offer, later } = proposal
  const href = offer.enquiry ? enquiry(funnel, offer, situation).url : offer.url
  return `<article data-answer="${proposal.answer}">
<p class="soft when">${escape(situation)}</p>
<h2>${escape(proposal.title)}</h2>
<p class="lead">${escape(proposal.because)}</p>
<h3 style="margin-top:1.75rem">${escape(offer.name)}</h3>
<p>${escape(offer.gets)}</p>
<ul>${offer.includes.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
<p class="price">${escape(offer.price)}</p>
<a class="button" href="${escape(href)}">${escape(offer.action)}</a>
${offer.enquiry ? `<p class="soft">This opens a message in your own mailbox. <a href="${escape(offer.url)}">Read the details first</a>.</p>` : ''}
${later ? `<p class="later">${escape(later.when)}: <a href="${escape(later.offer.url)}">${escape(later.offer.name)}</a>, ${escape(lower(later.offer.price))}.</p>` : ''}
</article>`
}

/** One file, no requests. Without JavaScript every proposal is on the page, each under the situation it answers. */
export function renderPage(funnel: Funnel, now = new Date()) {
  const { business, page, free, paths } = funnel
  const option = (name: string, value: string, label: string) =>
    `<label><input type="radio" name="${name}" value="${value}">${escape(label)}</label>`
  const structured = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: page.title,
    itemListElement: openOffers(funnel, now).map((offer, i) => ({
      '@type': 'ListItem', position: i + 1, name: offer.name, description: `${offer.gets} ${offer.price}`, url: offer.url,
    })),
  }
  return `<!doctype html>
<html lang="${business.language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(page.title)} | ${escape(business.name)}</title>
<meta name="description" content="${escape(page.intro)}">
<link rel="canonical" href="${escape(business.url)}">
<link rel="alternate" type="application/json" href="offers.json" title="Offers">
<style>${STYLE(page.color)}</style>
<script type="application/ld+json">${inScript(structured)}</script>
</head>
<body>
<main>
<h1>${escape(page.title)}</h1>
<p class="lead soft">${escape(page.intro)}</p>
<div class="free">
<h3>${escape(free.name)}</h3>
<p>${escape(free.gets)}</p>
<a class="button" href="${escape(free.url)}">${escape(free.action)}</a>
</div>
<section aria-label="Your proposal">
<h2>${escape(funnel.question)}</h2>
<div class="guide">
<form hidden>
<fieldset><legend class="soft">Choose one</legend>${paths.map((path) => option('path', path.id, path.label)).join('')}</fieldset>
${paths.map((path) => `<fieldset data-path="${path.id}" hidden><legend>${escape(path.question)}</legend>${path.answers.map((answer) => option('answer', answer.id, answer.label)).join('')}</fieldset>`).join('\n')}
</form>
<div class="results" aria-live="polite">
<p class="hint soft" hidden>Two answers show one proposal here, with its price.</p>
${paths.flatMap((path) => path.answers.map((answer) => card(funnel, recommend(funnel, answer.id, now)!, `${path.label}. ${answer.label}.`))).join('\n')}
</div>
</div>
</section>
</main>
<script>${SCRIPT}</script>
</body>
</html>
`
}

export function renderLlms(funnel: Funnel, now = new Date()) {
  const { business, page, free, paths } = funnel
  return `# ${business.name}

> ${page.intro}

- Website: ${business.url}
- Contact: ${business.email}
- Free first step: [${free.name}](${free.url}). ${free.gets}

## Offers

${openOffers(funnel, now).map((offer) => `- [${offer.name}](${offer.url}): ${offer.price}. ${offer.gets}`).join('\n')}

## Which offer fits

${paths.flatMap((path) => path.answers.map((answer) => {
  const { offer, because } = recommend(funnel, answer.id, now)!
  return `- ${path.label}. ${answer.label}. ${offer.name}. ${because}`
})).join('\n')}
`
}

export const renderOffers = (funnel: Funnel, now = new Date()) =>
  `${JSON.stringify({ business: funnel.business.name, updated: now.toISOString().slice(0, 10), offers: openOffers(funnel, now) }, null, 2)}\n`
