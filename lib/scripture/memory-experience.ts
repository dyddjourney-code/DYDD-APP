/** Browser-only memory practice. No service worker, server scheduler or account writes. */
export type Palette = 'forest' | 'daylight' | 'campfire' | 'fieldnotes';
export const palettes: {id:Palette; name:string; detail:string}[] = [
 {id:'forest',name:'Forest night',detail:'Dark / deep pine + brass'},
 {id:'daylight',name:'Daylight',detail:'Light / ivory + evergreen'},
 {id:'campfire',name:'Campfire',detail:'Mixed / charcoal + warm parchment'},
 {id:'fieldnotes',name:'Field notes',detail:'Mixed / pale canvas + forest card'},
];
export type Recurrence = 'once' | 'daily' | 'weekdays' | 'weekly' | 'random';
export type Schedule = { id:string; start:string; time:string; recurrence:Recurrence; next:number; enabled:boolean; zone:string };
export type Challenge = { category:string; target:number; completed:string[]; started:string };
export type Invite = {v:1; category:string; target:number; palette:Palette};
export function nextOccurrence(schedule:Pick<Schedule,'start'|'time'|'recurrence'>, after:number, random= Math.random):number|null {
 const first=new Date(`${schedule.start}T${schedule.time}:00`);
 if(!Number.isFinite(first.getTime()))return null;
 if(schedule.recurrence==='random')return Math.max(first.getTime(),after+(15+Math.floor(random()*106))*60000);
 if(schedule.recurrence==='once')return first.getTime()>after?first.getTime():null;
 const candidate=new Date(first);const now=new Date(after);
 if(candidate.getTime()<=after){candidate.setFullYear(now.getFullYear(),now.getMonth(),now.getDate());if(candidate.getTime()<=after)candidate.setDate(candidate.getDate()+1);}
 for(let n=0;n<14;n++){
  const weekday=candidate.getDay();
  if(schedule.recurrence==='daily'||(schedule.recurrence==='weekdays'&&weekday!==0&&weekday!==6)||(schedule.recurrence==='weekly'&&weekday===first.getDay()))return candidate.getTime();
  candidate.setDate(candidate.getDate()+1);
 }
 return null;
}
export function parseInvite(hash:string,categories:string[]):Invite|null{
 try{const encoded=new URLSearchParams(hash.replace(/^#/, '')).get('challenge');if(!encoded||encoded.length>1200)return null;const v=JSON.parse(encoded);if(v.v!==1||!['all',...categories].includes(v.category)||!Number.isInteger(v.target)||v.target<1||v.target>47||!palettes.some(p=>p.id===v.palette))return null;return {v:1,category:v.category,target:v.target,palette:v.palette};}catch{return null;}
}
export function inviteUrl(origin:string,invite:Invite){return `${origin}/outfitter/scripture-memory#challenge=${encodeURIComponent(JSON.stringify(invite))}`;}
const icsEscape=(s:string)=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
export function calendarFile(schedule:Schedule,url:string){
 if(schedule.recurrence==='random')throw Error('Random checks run in this browser, not in your calendar.');
 const date=new Date(schedule.next);const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 // Floating local time deliberately follows the calendar device's local zone, including DST.
 const local=`${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}T${String(date.getHours()).padStart(2,'0')}${String(date.getMinutes()).padStart(2,'0')}00`;
 const rule=schedule.recurrence==='daily'?'FREQ=DAILY':schedule.recurrence==='weekdays'?'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR':schedule.recurrence==='weekly'?'FREQ=WEEKLY':null;
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DYDD//Scripture Memory//EN','BEGIN:VEVENT',`UID:${schedule.id}@dydd-memory`,`DTSTAMP:${stamp(new Date())}`,`DTSTART:${local}`,'DURATION:PT10M',...(rule?[`RRULE:${rule}`]:[]),'SUMMARY:DYDD Scripture Memory',`DESCRIPTION:${icsEscape('Return to your memory kit. Local calendar time; reminders are managed by your calendar app. '+url)}`,`URL:${url}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Time to practice Scripture Memory','END:VALARM','END:VEVENT','END:VCALENDAR',''].map(line=>line.match(/.{1,70}/g)?.join('\r\n ')||'').join('\r\n');
}
