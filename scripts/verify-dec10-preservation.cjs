const fs=require('fs'),cp=require('child_process'),crypto=require('crypto'),assert=require('assert/strict');
const baseline='dfc7a1372c5416e4307f5ae581fa9e710f656a95';
const out='/home/openclaw/.openclaw/workspace/outputs/sandbox2-dec10-final';
const git=(...a)=>cp.execFileSync('git',a,{maxBuffer:40*1024*1024});const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const files=git('ls-tree','-r','--name-only',baseline,'--','public','content','lib','supabase','app/api','middleware.ts','app/gear/actions.ts','components/designpd-expedition.tsx','components/designpd-expedition.module.css','components/ranger-desk.tsx','components/ranger-counter.tsx').toString().trim().split('\n').filter(Boolean).filter(f=>f!=='lib/journey/dydd-course-outline.ts');
const changed=files.filter(f=>!fs.existsSync(f)||hash(git('show',baseline+':'+f))!==hash(fs.readFileSync(f)));
fs.writeFileSync(out+'/preservation.json',JSON.stringify({baseline,count:files.length,changed,exception:'Course Resources presentation only in lib/journey/dydd-course-outline.ts; stable row/slug/response keys preserved',time:new Date().toISOString()},null,2));assert.deepEqual(changed,[]);console.log('PASS exact baseline source/media/API/scoring/auth/billing/schema/Ranger/DesignPD:',files.length);
