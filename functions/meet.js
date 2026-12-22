import {meet} from '../worker/meet.js'
export async function onRequestPost({request,env}) {
  if (!env.DB) return Response.json({error:'Missing DB binding'}, {status:503})
  try { return await meet(request,env.DB) }
  catch (e) {
    if (e instanceof SyntaxError) return new Response('Invalid JSON',{status:400})
    throw e
  }
}
