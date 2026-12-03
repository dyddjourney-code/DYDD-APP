import { allowedRequest } from './owner-review/boundary';
export const dynamic='force-dynamic';
export function GET(request:Request){return allowedRequest(request) ? Response.redirect(new URL('/owner-review',request.url),307) : new Response('Not found',{status:404});}
