const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process'),load=require('../scripts/fruitlife-test-load.cjs');
const base='26f2aab0ce5d446c5965633a1df9ce6e28b143f8';
const original=JSON.parse(execFileSync('git',['show',base+':content/journey/story-desire-review-2026-11-19.json'],{encoding:'utf8'})),current=require('../content/journey/story-desire-review-2026-11-19.json');
for(const slug of Object.keys(original)){
 const before=structuredClone(original[slug]),after=structuredClone(current[slug]);
 if(slug==='story-pauls-testimony-38'){
  const normalized=blocks=>blocks.filter(b=>!['First','Second','Third','Fourth','Fifth'].includes(b.text)).map(b=>b.text||JSON.stringify(b)).join(' ').replace(/(?:First|Second|Third|Fourth|Fifth), /g,'').replace(/\s+/g,' ').trim();
  assert.equal(normalized(before.lessonBody),normalized(after.lessonBody),'Paul authored words preserved; only ordinal headings separated');
  assert.deepEqual(after.lessonBody.filter(b=>b.type==='heading'&&['First','Second','Third','Fourth','Fifth'].includes(b.text)).map(b=>b.text),['First','Second','Third','Fourth','Fifth']);
  delete before.lessonBody;delete after.lessonBody;
 }
 assert.deepEqual(after,before,'All CARE/keys/prayers, neighboring authored lessons unchanged '+slug);
}
const mapping=require('../content/journey/dec10-review-images.json'),outline=load('lib/journey/dydd-course-outline.ts').dyddMainCourseOutline.flatMap(m=>m.units);
assert.equal(Object.keys(mapping).length,20);
for(const [slug,entry]of Object.entries(mapping)){
 assert.equal(outline.find(u=>u.slug===slug).media.image,entry.image);
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public'+entry.image)).digest('hex'),entry.sha256,'Exact original image bytes '+slug);
 assert(entry.source.startsWith('https://images.squarespace-cdn.com/content/v1/685da500fbad741e29c08c78/'));
}
const resources=outline.find(u=>u.slug==='welcome-and-orientation-course-resources-5').lessonBody.find(b=>b.type==='link');
assert.equal(resources.href,'https://www.amazon.com/Discover-Your-Divine-Design-Biblical/dp/B0GJ733WX2');assert.equal(resources.newTab,true);
console.log('PASS 20 exact source images/stable mappings; Paul five headings with all original prose; CARE/keys/prayers untouched; exact Amazon book.');
