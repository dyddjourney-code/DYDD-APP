/** Read-only exact-baseline inventory; no network/database mutations. */
const fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),path=require('path');
const baseline='c602cd4db709d4914108b91dbf34e2746e53f58b';
const output=process.env.NOTES_OUT||'/home/openclaw/.openclaw/workspace/outputs/sandbox2-field-notes-20261210';
const git=(...args)=>cp.execFileSync('git',args,{maxBuffer:30*1024*1024});
const files=git('ls-tree','-r','--name-only',baseline,'--','public','content','lib','supabase','app/api','middleware.ts','components/ranger-desk.tsx','components/ranger-counter.tsx','components/ranger-reading-book.tsx').toString().trim().split('\n').filter(f=>f&&f!=='app/api/course-reflections/discussion/route.ts');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const rows=files.map(file=>({file,baseline:sha(git('show',baseline+':'+file)),current:fs.existsSync(file)?sha(fs.readFileSync(file)):null}));
const changed=rows.filter(r=>r.baseline!==r.current);
fs.mkdirSync(output,{recursive:true});fs.writeFileSync(path.join(output,'final-preservation.json'),JSON.stringify({baseline,capturedAt:new Date().toISOString(),status:changed.length?'FAIL':'PASS',protectedOriginalBlobs:rows.length,explicitlyChangedApi:'app/api/course-reflections/discussion/route.ts — authorized active relevant Circle reminder gate only',changed,rows},null,2));
if(changed.length)throw Error('Protected original source/media/API/Ranger/schema changed: '+changed.map(r=>r.file).join(', '));
console.log('PASS exact original source/media/API/auth/billing/Ranger/schema blobs:',rows.length);
