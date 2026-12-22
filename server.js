// Local development only. The Pages Function uses the same handler with D1.
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync, readdirSync} from 'node:fs'
import {extname} from 'node:path'
import {onRequestPost} from './functions/meet.js'

const db = new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_powerful_iron_patriot.sql','utf8'))
const DB = {
  prepare(sql) {
    const stmt = db.prepare(sql)
    return {bind: (...args) => () => stmt.columns().length
      ? {results: stmt.all(...args)} : {meta: stmt.run(...args)}}
  },
  batch(tasks) {
    db.exec('BEGIN')
    try {
      const result = tasks.map(run => run())
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
}
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.glb':'model/gltf-binary','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.txt':'text/plain'}
const files = new Set(readdirSync('public'))
const port = Number(process.env.PORT || 3000)
createServer(async (req,res) => {
  try {
    const base = 'http://' + req.headers.host
    const path = new URL(req.url,base).pathname
    if (path === '/meet' && req.method === 'POST') {
      let body = ''
      req.setEncoding('utf8')
      for await (const chunk of req) {
        body += chunk
        if (body.length > 16000) return res.writeHead(413).end()
      }
      const request = new Request(base+'/meet',{method:'POST',headers:req.headers,body})
      const response = await onRequestPost({request,env:{DB}})
      res.writeHead(response.status,Object.fromEntries(response.headers))
      return res.end(await response.text())
    }
    const name = path === '/' ? 'index.html' : path.slice(1)
    if (!files.has(name) || !['GET','HEAD'].includes(req.method)) return res.writeHead(404).end()
    const bytes = readFileSync('public/'+name)
    res.writeHead(200,{'Content-Type':types[extname(name)]||'application/octet-stream','Content-Length':bytes.length,'Permissions-Policy':'microphone=(self)'})
    res.end(req.method === 'HEAD' ? undefined : bytes)
  } catch (error) {
    console.error(error)
    res.writeHead(500).end()
  }
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port))
