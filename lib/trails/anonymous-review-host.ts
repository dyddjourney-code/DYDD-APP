import { isSandbox2SceneHost } from '@/lib/basecamp/scene-host';
/** Fail closed on every deployment except the identified Sandbox2 project. */
export function isAnonymousCourseReviewHost(host:string, env=process.env) {
 return env.VERCEL_PROJECT_ID === 'prj_OIFpZrQcv3uqs14PEiBD1lVngXrH' &&
  env.NEXT_PUBLIC_DYDD_SANDBOX_SUPABASE_REF === 'atemrshtshxoqnuevvqu' &&
  isSandbox2SceneHost(host,env);
}
export function isAnonymousCourseReviewPath(path:string) {
 return path === '/journey' || /^\/courses\/(?:designid-foundations|designpd-alignment|spiritual-gifts-service|fruitlife-360-formation|discover-your-divine-design)$/.test(path);
}
