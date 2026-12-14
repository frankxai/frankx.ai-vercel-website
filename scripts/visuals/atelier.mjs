// Portable composition adapter for the blog visual system. No network or publishing.
export const families = ['Intelligence Editorial','Character Universe','Product Intelligence','Starlight Architecture','Human Intelligence','Mythic Intelligence']
export const formats = {hero:[1920,1080],youtube:[1280,720],og:[1200,630],social:[1080,1350],vertical:[1080,1920],newsletter:[1200,600]}
const route = {benchmark:2,workflow:2,architecture:3,founder:4,lesson:1,story:5,essay:0}
const safe = x => String(x).replaceAll('&','&amp;').replaceAll('>', '&gt;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function asset(x) {
  if (!/^art\/[a-zA-Z0-9._-]+$/.test(x)) throw Error('Expected a local art file')
  return x
}
export function plan(b) {
  for (const k of ['brand','franchise','thesis','audience','action','headline','source','alt','rights','version','evidence','criteria']) {
    if (!b[k]) throw Error('Missing '+k)
  }
  const family = b.family ?? families[route[b.franchise]]
  const i = families.indexOf(family)
  if (i<0 || !formats[b.channel] || !Object.hasOwn(formats,b.channel)) throw Error('Unknown family or format')
  if (b.paid && b.franchise==='benchmark') throw Error('Paid verdict')
  const [width,height] = formats[b.channel]
  const ratio=width/height
  if (b.aspect && Math.abs(b.aspect-ratio)>.001) throw Error('Aspect mismatch')
  const character=b.character || (i===1 ? 'Mini Frank' : null)
  const strategy=['concept','locked reference','capture or labelled illustration','technical plate','documentary','canon plate'][i]
  const template=b.template || ['split','scene','plate','drawing','folio','scene'][i]
  const title=b.headlines?.[b.channel] || b.headline
  const font=b.tokens?.display || ([0,4,5].includes(i)?'serif':'display')
  if(!['display','serif','mono','body'].includes(font)) throw Error('Unknown token')
  const blockers=['independent review']
  if(b.rights!=='cleared') blockers.push('rights')
  if(!b.evidenceReceipt) blockers.push('evidence')
  if(character && !b.referenceHash) blockers.push('identity')
  if(!b.scores || b.scores.length!==10 || !b.scores.every(n=>Number.isInteger(n)&&n>=0&&n<=10) || b.scores.reduce((a,v)=>a+v,0)<90) blockers.push('score')
  return {...b,width,height,family,character,strategy,template,title,font,blockers,review:'hold',deployment:'blocked'}
}
export function cover(b) {
  const x=plan(b)
  const tall=x.height>x.width
  const split=!tall && ['split','folio','drawing'].includes(x.template)
  const dark=['scene','split','drawing'].includes(x.template)
  const label=x.paid?'Sponsored · '+x.sponsor:x.label||x.brand
  if(x.paid&&!x.sponsor) throw Error('Missing sponsor')
  return `<article class="cover ${dark?'dark':''} ${split?'side':''} ${tall?'tall':''} ${x.template==='plate'?'plate':''}" style="width:${x.width}px;height:${x.height}px">
  <header>${x.logo?'<img alt="" src="'+asset(x.logo)+'">':''}${safe(label)} <span>${safe(x.number||'')}</span></header>
  <img class="art" src="${asset(x.source)}" alt="${safe(x.alt)}">
  <div class="copy"><h1 class="${x.font}">${safe(x.title)}</h1>${x.subtitle&&x.channel!=='youtube'?'<p>'+safe(x.subtitle)+'</p>':''}</div></article>`
}
