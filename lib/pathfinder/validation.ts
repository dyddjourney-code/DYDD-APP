export const uuid = (v: unknown): v is string => typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const keys = (v: Record<string,unknown>, allowed:string[]) => Object.keys(v).every(k=>allowed.includes(k));
const str = (v:unknown,max:number) => typeof v==='string' && v.length<=max;
const id = (v:unknown) => str(v,200) && (v as string).length>0;
export function validDocument(v:unknown):boolean {
 if(!object(v)||!keys(v,['title','sections'])||!str(v.title,200)||!Array.isArray(v.sections)||v.sections.length>50)return false;
 let count=0; const sections=new Set(); const blocks=new Set();
 for(const s of v.sections){
  if(!object(s)||!keys(s,['id','blocks'])||!id(s.id)||sections.has(s.id)||!Array.isArray(s.blocks)||s.blocks.length>200)return false;
  sections.add(s.id);
  for(const b of s.blocks){
   if(++count>2000||!object(b)||!keys(b,['id','text','source'])||!id(b.id)||blocks.has(b.id)||!str(b.text,20000))return false;
   blocks.add(b.id);
   if(b.source!==undefined){const p=b.source;if(!object(p)||!keys(p,['questionId','revision','roundId','capturedAt','text'])||!id(p.questionId)||!Number.isSafeInteger(p.revision)||(p.revision as number)<0||!id(p.roundId)||!str(p.capturedAt,80)||!Number.isFinite(Date.parse(p.capturedAt as string))||!str(p.text,20000))return false;}
  }
 }
 return true;
}
export function validSave(b:unknown):b is {action:'save'|'archive';id:string;expectedRevision:number;mutationId:string;document:Record<string,unknown>;archived?:boolean}{
 return object(b)&&keys(b,['action','id','expectedRevision','mutationId','document','archived'])&&(b.action==='save'||b.action==='archive')&&uuid(b.id)&&uuid(b.mutationId)&&Number.isSafeInteger(b.expectedRevision)&&(b.expectedRevision as number)>=0&&(b.expectedRevision as number)<2147483647&&(b.archived===undefined||typeof b.archived==='boolean')&&validDocument(b.document);
}
