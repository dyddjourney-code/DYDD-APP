/** This deployment is exclusively behind Vercel Authentication (all deployments).
 * Never use a query token, browser identity label, forwarded identity or learner cookie.
 * The runtime project/host pins are defense in depth, not a substitute for platform SSO.
 */
export function allowedRequest(request:Request){
 const host='dydd-sandbox2-owner-review.vercel.app';
 return process.env.DYDD_OWNER_REVIEW_ENABLED==='true' &&
  process.env.DYDD_OWNER_REVIEW_PROJECT_ID==='prj_ZVb3BPRQlNRP1jvzSCHOCOnBvfzV' &&
  process.env.VERCEL_PROJECT_ID===process.env.DYDD_OWNER_REVIEW_PROJECT_ID &&
  process.env.VERCEL_ENV==='production' &&
  new URL(request.url).host===host && request.headers.get('host')===host &&
  process.env.OWNER_REVIEW_STORAGE_URL==='https://atemrshtshxoqnuevvqu.supabase.co';
}
