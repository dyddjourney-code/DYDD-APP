/** Sandbox2 public artwork review is never authority to read/save personal data. */
export function sandbox2LegacyPreviewDisabled(){
 return process.env.VERCEL_PROJECT_ID==='prj_OIFpZrQcv3uqs14PEiBD1lVngXrH'||
 process.env.VERCEL_PROJECT_PRODUCTION_URL==='dydd-online-school-sandbox-2.vercel.app';
}
