import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cover,plan,formats} from './atelier.mjs'
const brief={brand:'FrankX',franchise:'benchmark',thesis:'test',audience:'dev',action:'compare',source:'art/a.webp',headline:'<one>',alt:'test',channel:'hero',rights:'pending',evidence:'protocol',criteria:'90',version:1}
test('hold automatic outputs and escape copy',()=>{
 for (const channel of Object.keys(formats)){
  const b={...brief,channel}
  assert.equal(plan(b).deployment,'blocked')
  assert.match(cover(b),/&lt;one&gt;/)
 }
})
test('reject paid comparisons, remote art and mismatched crops',()=>{
 for(const patch of [{paid:true},{source:'https://example.org/a.jpg'},{aspect:1},{channel:'bad'}]) assert.throws(()=>cover({...brief,...patch}))
})
test('disclose funded lessons and require an identity reference',()=>{
 const b={...brief,franchise:'lesson',paid:true,sponsor:'Example'}
 assert.match(cover(b),/Sponsored · Example/)
 assert.ok(plan(b).blockers.includes('identity'))
})
