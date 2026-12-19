import {loadGatherings, gatheringActor, operateGatherings} from '@/lib/gathering/server';
import {GatheringError} from '@/lib/gathering/core';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
const reply = (body: unknown, status = 200) => Response.json(body, {status, headers: {'Cache-Control': 'private, no-store', 'Vary': 'Cookie'}});
function errorReply(error: unknown) { return error instanceof GatheringError ? reply({error: error.message}, error.status) : reply({error: 'Gathering Guide is temporarily unavailable. Please retry.'}, 503); }
export async function GET(request:Request) { try { const origin=request.headers.get("origin"); if ((origin && origin!==new URL(request.url).origin)||request.headers.get("sec-fetch-site")==="cross-site") return reply({error:"Open Gathering Guide on this site."},403);return reply(await loadGatherings(await gatheringActor()));} catch (error) {return errorReply(error);} }
export async function POST(request: Request) {
 try {
  // Reject missing/null origins as well as cross-site requests: this cookie-authenticated route has no token bypass.
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin || request.headers.get('sec-fetch-site') === 'cross-site') return reply({error: 'Open Gathering Guide on this site to save changes.'}, 403);
  if (!(request.headers.get('content-type') || '').toLowerCase().startsWith('application/json')) return reply({error: 'Send JSON gathering details.'}, 415);
  const actor = await gatheringActor();
  // Byte budget protects the API, not member seats: callers can add unlimited members over multiple requests.
  const reader = request.body?.getReader(); if (!reader) return reply({error: 'Provide gathering details.'}, 400);
  const chunks: Uint8Array[] = []; let size = 0;
  while (true) { const {done, value} = await reader.read(); if (done) break; size += value.byteLength; if (size > 1000000) {await reader.cancel(); return reply({error: 'Save this change in smaller batches.'}, 413);} chunks.push(value); }
  let input; try {input = JSON.parse(Buffer.concat(chunks).toString('utf8'));} catch {return reply({error: 'Provide valid JSON gathering details.'}, 400);}
  return reply(await operateGatherings(actor, input));
 } catch (error) {return errorReply(error);}
}
