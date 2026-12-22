const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
const simple=(v,n)=>typeof v==='string'?v.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n):''
const uid=/^[a-f0-9]{32}$/
export async function meet(req,db){
 const origin=req.headers.get('origin')
 if(req.method!=='POST'||(origin&&origin!==new URL(req.url).origin)||!req.headers.get('content-type')?.startsWith('application/json'))return reply({},403)
 const raw=await req.text()
 if(raw.length>16000)return reply({},413)
 const b=JSON.parse(raw),room=b?.room
 if(!uid.test(b?.key)||room!=='garden')return reply({},400)
 const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(room+b.key)))).slice(0,16).map(n=>n.toString(16).padStart(2,'0')).join('')
 const now=Date.now(),cut=now-16000
 const sql=(s,...args)=>db.prepare(s).bind(...args)
 if(b.leave){await db.batch([sql('DELETE FROM visitors WHERE id=?',id),sql('DELETE FROM notes WHERE (sender=? OR dest=?) AND dest<>?',id,id,'')]);return reply({})}
 const v=b.state
 if(!Array.isArray(v)||v.length!==7||!v.slice(0,4).every(n=>Number.isFinite(n)&&Math.abs(n)<10000)||!['idle','walk','run','ground','bench','lie','fly'].includes(v[4]))return reply({},400)
 const state=JSON.stringify([...v.slice(0,5),!!v[5],!!v[6]])
 const label=simple(b.name,18)||'Visitor',cursor=Number.isSafeInteger(b.cursor)?b.cursor:0
 const tasks=[sql(`INSERT INTO visitors(id,room,label,state,seen,said)
 SELECT ?,?,?,?,?,0 WHERE (SELECT COUNT(*) FROM visitors WHERE room=? AND seen>? AND id<>?)<12
 ON CONFLICT(id) DO UPDATE SET state=excluded.state,seen=excluded.seen,label=excluded.label WHERE visitors.seen<=?`,id,room,label,state,now,room,cut,id,now-165)]
 const body=simple(b.text,180)
 if(body){
  tasks.push(sql("INSERT INTO notes(room,sender,label,dest,body,stamp) SELECT room,id,label,'',?,? FROM visitors WHERE id=? AND seen=? AND said<?",body,now,id,now,now-800))
  tasks.push(sql("UPDATE visitors SET said=? WHERE id=? AND seen=? AND said<?",now,id,now,now-800))
 }
 const sig=b.signal
 if(sig&&uid.test(sig.to)&&typeof sig.sdp==='string'&&sig.sdp.length<12500&&['offer','answer'].includes(sig.type)&&v[5]){
  tasks.push(sql(`INSERT INTO notes(room,sender,label,dest,body,stamp) SELECT ?,?,?,id,?,? FROM visitors WHERE id=? AND room=? AND seen>? AND json_extract(state,'$[5]')=1 AND EXISTS(SELECT 1 FROM visitors WHERE id=? AND seen=?)`,room,id,label,JSON.stringify({type:sig.type,sdp:sig.sdp}),now,sig.to,room,cut,id,now))
 }
 if(Math.random()<.08){tasks.push(sql('DELETE FROM visitors WHERE seen<?',cut),sql('DELETE FROM notes WHERE stamp<?',now-90000))}
 tasks.push(sql('SELECT id,label,state FROM visitors WHERE room=? AND seen>? ORDER BY id LIMIT 12',room,cut),
 sql("SELECT seq,sender,label,dest,body FROM notes WHERE room=? AND seq>? AND stamp>? AND (dest='' OR (dest=? AND stamp>?)) ORDER BY seq DESC LIMIT 40",room,cursor,now-90000,id,now-18000))
 const out=await db.batch(tasks),people=out.at(-2).results
 if(!people.some(p=>p.id===id))return reply({full:true},409)
 return reply({id,people,messages:out.at(-1).results.reverse(),sent:!!body&&!!out[1].meta.changes})
}
