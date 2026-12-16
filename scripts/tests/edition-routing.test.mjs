// Run from the checkout root with Node 24. No provider or delivery calls.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import vm from 'node:vm'
import * as crypto from 'node:crypto'
const route = readFileSync('app/api/subscribe/route.ts','utf8')
const script = readFileSync('scripts/newsletter/send.mjs','utf8')
const code = stripTypeScriptTypes(route.replace(/^import .*$/gm,'').replace(/^export /gm,''))
const env = { RESEND_API_KEY:'test', NEWSLETTER_PREFERENCES_SECRET:'fixture' }
const keys = ['creation-chronicles','ai-architect','music-lab','arcanea','investor','inner-circle']
const variable = k => 'FRANKX_EDITION_'+k.replaceAll('-','_').toUpperCase()
keys.forEach((k,i)=>env[variable(k)]='00000000-0000-4000-8000-00000000000'+i)
let segments=new Set(), suppressed=false, exists=true, token, fail=false
const names=['Frontier Intelligence','AI Architect Dispatch','Music Letters','The Living Atlas','Freedom Engine','Frontier Lab']
const topics=keys.map((key,i)=>'10000000-0000-4000-8000-00000000000'+i)
const subscribed=new Set()
let wrongDefault=false,failTopic=false
const details=id=>({id,name:'FrankX - '+names[topics.indexOf(id)],default_subscription:wrongDefault?'opt_in':'opt_out'})
const pending = new Map()
let offline = false
const createRedisClient = () => ({
  async set(k,v) { if(offline) throw Error('offline'); pending.set(k,v); return 'OK' },
  async get(k) { if(offline) throw Error('offline'); return pending.get(k) ?? null },
})
const context={createRedisClient,...crypto,process:{env},Buffer,URL,URLSearchParams,AbortSignal,NextResponse:Response,
  siteConfig:{url:'https://example.invalid'},sanitizeIntent:()=>undefined,getClientIdentifier:()=> 'mock',
  emailRatelimit:{limit:async()=>({success:true})},
  fetch:async(url,opt)=>{
    if(url.includes('growth-capture'))return Response.json({accepted:true})
    if(url.endsWith('/emails')){
      token=new URL(JSON.parse(opt.body).text.split('\n')[2]).searchParams.get('verify')
      return Response.json({})
    }
    if(url.includes('/topics/')) return Response.json(details(url.split('/').pop()))
    if(url.endsWith('/topics')){
      if(opt.method==='PATCH'){
        if(failTopic)return new Response(null,{status:503})
        const batch=JSON.parse(opt.body)
        assert.ok(Array.isArray(batch))
        assert.equal(batch.length,1)
        const {id,subscription}=batch[0]
        if(subscription==='opt_in')subscribed.add(id)
        else subscribed.delete(id)
        return Response.json({})
      }
      return Response.json({data:topics.map(id=>({id,subscription:subscribed.has(id)?'opt_in':'opt_out'}))})
    }
    if(url.endsWith('/contacts')){
      assert.ok(JSON.parse(opt.body).topics.every(x=>x.subscription==='opt_out'))
      exists=true;return Response.json({})
    }
    if(url.endsWith('/segments'))return Response.json({data:[...segments].map(id=>({id}))})
    if(url.includes('/segments/')){
      if(fail)return new Response(null,{status:503})
      const id=url.split('/').pop()
      if(opt.method==='DELETE')segments.delete(id)
      else segments.add(id)
      return Response.json({})
    }
    assert.ok(url.includes('/contacts/'))
    return Response.json({id:'fixture',unsubscribed:suppressed},{status:exists?200:404})
  }}
const post=vm.runInNewContext(code+'\nPOST',context)
const run=(listType,editionAction='add',editionToken)=>post(new Request('https://example.invalid/api/subscribe',
  {method:'POST',body:JSON.stringify({email:'unit@example.org',listType,editionAction,editionToken})}))
for(const a of keys)for(const b of keys)if(a!==b){
  const first=env[variable(a)],next=env[variable(b)]
  segments=new Set([first])
  assert.equal((await run(b)).status,202)
  assert.deepEqual([...segments],[first])
  assert.equal((await run(a,'add',token)).status,401)
  assert.equal((await run(b,'remove',token)).status,401)
  for(let i=0;i<2;i++)assert.equal((await run(b,'add',token)).status,200)
  assert.deepEqual([...segments],[first,next])
  assert.equal((await run(a,'remove')).status,202)
  assert.equal((await run(a,'remove',token)).status,200)
  assert.deepEqual([...segments],[next])
}
segments.clear();exists=false
await run(keys[0]);fail=true
assert.equal((await run(keys[0],'add',token)).status,503)
fail=false;assert.equal((await run(keys[0],'add',token)).status,200)
const oldAdd=token
await run(keys[0],'remove')
assert.equal((await run(keys[0],'remove',token)).status,200)
assert.equal((await run(keys[0],'add',oldAdd)).status,503)
assert.equal(segments.size,0)
offline=true
assert.equal((await run(keys[0])).status,503)
assert.equal((await run(keys[0],'remove',token)).status,503)
offline=false
suppressed=true;await run(keys[1]);assert.equal((await run(keys[1],'add',token)).status,409)
assert.equal((await run('unknown')).status,400)
let edition=keys[0],calls=0
const create=vm.runInNewContext(script.slice(script.indexOf('const editionKeys'),script.indexOf('const [mode, num'))+'\ncreateBroadcast',{
  process:{env}, IDENTITY:{audienceId:'legacy'},renderIssue:()=>({issue:{edition}}),
  resend:async(_,opts)=>{calls++;assert.equal(JSON.parse(opts.body).segment_id,env[variable(edition)]);throw Error('422')}
})
await assert.rejects(create(1),/422/);assert.equal(calls,1)
env[variable(keys[1])]=env[variable(keys[0])]
await assert.rejects(create(1),/distinct/);assert.equal((await run(keys[0])).status,503)
delete env[variable(keys[0])]
await assert.rejects(create(1),/distinct/);assert.equal((await run(keys[0])).status,503)
edition=undefined;await assert.rejects(create(1),/distinct/);assert.equal(calls,1)
env.FRANKX_EDITION_MODE='topics'
env.FRANKX_VERIFIED_POOL='20000000-0000-4000-8000-000000000000'
keys.forEach((key,i)=>env[variable(key).replace('EDITION','TOPIC')]=topics[i])
suppressed=false
for(const [i,a] of keys.entries())for(const [j,b] of keys.entries())if(i!==j){
  segments.clear();subscribed.clear();subscribed.add(topics[i])
  assert.equal((await run(b)).status,202)
  assert.deepEqual([...subscribed],[topics[i]])
  assert.equal((await run(b,'add',token)).status,200)
  assert.deepEqual([...subscribed],[topics[i],topics[j]])
  await run(a,'remove')
  assert.equal((await run(a,'remove',token)).status,200)
  assert.deepEqual([...subscribed],[topics[j]])
  assert.deepEqual([...segments],[env.FRANKX_VERIFIED_POOL])
}
wrongDefault=true
assert.equal((await run(keys[0])).status,503)
wrongDefault=false;subscribed.clear();failTopic=true
await run(keys[0])
assert.equal((await run(keys[0],'add',token)).status,503)
failTopic=false
assert.equal((await run(keys[0],'add',token)).status,200)
let lost=false
const createScoped=vm.runInNewContext(script.slice(script.indexOf('const editionKeys'),script.indexOf('const [mode, num'))+'\ncreateBroadcast',{
  process:{env}, IDENTITY:{audienceId:'legacy'},renderIssue:()=>({issue:{edition:keys[0]}}),
  resend:async(path,opts)=>{
    if(path.startsWith('/topics/'))return details(topics[0])
    if(path==='/broadcasts'){
      const body=JSON.parse(opts.body)
      assert.equal(body.segment_id,env.FRANKX_VERIFIED_POOL)
      assert.equal(body.topic_id,topics[0])
      return {id:'draft'}
    }
    return {id:'draft',status:'draft',segment_id:env.FRANKX_VERIFIED_POOL,topic_id:lost?null:topics[0]}
  }
})
assert.equal((await createScoped(1)).broadcastId,'draft')
lost=true;await assert.rejects(createScoped(1),/Unverified/)
wrongDefault=true;await assert.rejects(createScoped(1),/opt-out/)
console.log('PASS 30 segment pairs, 30 topic pairs, suppression, retries, stale links, isolation and broadcast filter readback')