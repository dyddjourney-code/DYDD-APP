const assert=require('node:assert/strict');
const load=require('../scripts/fruitlife-test-load.cjs');
const {appearanceAppliesToPath}=load('lib/profile/appearance.ts');
const enabled=['/profile','/hq','/journey','/courses/designid-foundations','/courses/arrival/designid','/courses/report/designid','/learn/designid-foundations/how-to-care','/outfitter/scripture-memory','/outfitter/gathering-guide'];
const original=['/','/base-camp','/ranger-station','/field-kit','/field-kit/reflections/discover-your-divine-design','/gear','/outfitter','/camp-circle','/camp-circle/my-circles','/live','/fireside','/pathfinder','/designid','/assessments/designid','/profile-other','/journey-other','/courses-other','/outfitter/scripture-memory-other'];
for(const p of enabled)assert(appearanceAppliesToPath(p),p+' is a selected-palette reader');
for(const p of original)assert(!appearanceAppliesToPath(p),p+' retains original skin');
console.log('PASS '+(enabled.length+original.length)+' exact route boundary cases');
