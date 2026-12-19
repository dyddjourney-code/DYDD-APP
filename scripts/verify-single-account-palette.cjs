// Contract regression: unrelated legacy appearance fields cannot invalidate study links.
const ts=require('typescript'),fs=require('fs'),Module=require('module'),assert=require('node:assert/strict');
const m=new Module('memory-contract');m._compile(ts.transpileModule(fs.readFileSync('lib/scripture/memory-experience.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,'memory-contract.js');
const {parseInvite,inviteUrl}=m.exports;let checks=0;
for(const palette of ['forest','daylight','campfire','fieldnotes','retired',null,undefined]){
 const input={v:1,category:'Grace',target:3,palette,email:'ignored@example.invalid',completed:['not-shared']};
 assert.deepEqual(parseInvite('#challenge='+encodeURIComponent(JSON.stringify(input)),['Grace']),{v:1,category:'Grace',target:3});checks++;
 const link=inviteUrl('https://example.invalid',input);assert.deepEqual(JSON.parse(new URLSearchParams(new URL(link).hash.slice(1)).get('challenge')),{v:1,category:'Grace',target:3});checks++;
}
for(const patch of [{v:2},{category:'unrecognized'},{target:0},{target:48},{target:1.5}]){assert.equal(parseInvite('#challenge='+encodeURIComponent(JSON.stringify({v:1,category:'Grace',target:3,...patch})),['Grace']),null);checks++;}
assert(!fs.readFileSync('components/memory-experience.tsx','utf8').includes('setPalette'));checks++;
assert(!fs.readFileSync('components/memory-experience.module.css','utf8').includes('data-palette='));checks++;
const appearance=new Module('appearance-contract');appearance._compile(ts.transpileModule(fs.readFileSync('lib/profile/appearance.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,'appearance-contract.js');
const luminance=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return c[0]*.2126+c[1]*.7152+c[2]*.0722};
for(const p of appearance.exports.appearancePalettes)for(const token of ['cardtext','cardmuted']){const [a,b]=[luminance(p.card),luminance(p[token])].sort((a,b)=>b-a);assert((a+.05)/(b+.05)>=4.5,p.id+' exported '+token+' must remain AA on card');checks++;}
console.log(JSON.stringify({status:'PASS',checks}));
