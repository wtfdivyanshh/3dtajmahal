import {DatabaseSync} from 'node:sqlite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {meet} from '../worker/meet.js'
const db=new DatabaseSync(':memory:')
db.exec(fs.readFileSync('drizzle/0000_powerful_iron_patriot.sql','utf8'))
const testDB={
 prepare:s=>({bind:(...args)=>()=>s.startsWith('SELECT')?{results:db.prepare(s).all(...args)}:{meta:db.prepare(s).run(...args)}}),
 batch:tasks=>tasks.map(t=>t())
}
let n=Date.now();Date.now=()=>n+=900
const send=async (k,data={})=>{
 const req=new Request('https://tour.test/meet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({room:'garden',key:k.repeat(32),name:k,state:[1,0,3,.2,'bench',true,false],...data})})
 return (await meet(req,testDB)).json()
}
const A=await send('a'),B=await send('b',{text:'Hello!'})
assert.equal(B.people.length,2)
assert.equal((await send('a')).messages[0].body,'Hello!')
assert.deepEqual(await send('c',{room:'0'.repeat(32)}),{})
await send('a',{signal:{type:'offer',to:B.id,sdp:'test'}})
assert.equal((await send('b')).messages.length,2)
assert.equal((await send('c')).messages.length,1)
await send('b',{leave:true});assert.equal((await send('a')).people.length,2)
for(let k of ['b','d','e','f','2','3','4','5','6','7'])await send(k)
assert.equal((await send('a')).people.length,12);assert.equal((await send('1')).full,true)
n+=90000
const fresh=await send('9')
assert.equal(fresh.people.length,1);assert.equal(fresh.messages.length,0)
console.log('Roster, chat, single garden, voice signaling, leave, capacity, expiry passed')
import {voiceLevel} from '../public/range.js'
for(const [b,v] of [[[2,0,0],1],[[0,0,8],.5],[[0,12,0],0],[[11,0,6],0]]) assert.equal(voiceLevel([0,0,0],b),v)
