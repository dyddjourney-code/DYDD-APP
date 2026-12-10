const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
const {journeyDesignIdSnapshot}=load('lib/journey/designid-snapshot.ts');
const points={Architect_Pts:12,Artisan_Pts:24,Shepherd_Pts:36,Steward_Pts:48};
for(const scores of [{summary:{Primary:'Steward',Secondary:'Shepherd',...points}},{reportPayload:{Primary:'Steward',Secondary:'Shepherd',...points}}]){
 const snapshot={id:'isolated',assessment_type:'designid',scores,created_at:'2026-12-10T12:00:00Z'},report={all:[snapshot],latest:[snapshot]},before=JSON.stringify(report);
 const html=journeyDesignIdSnapshot(report);
 assert(html.includes('data-saved-designid-doughnut'));
 for(const color of ['#D4A451','#647C9B','#739D5E','#5A496B'])assert(html.includes(`stroke="${color}"`));
 for(const dash of [10,20,30,40])assert(html.includes(`stroke-dasharray="${dash} ${100-dash}"`));
 assert(html.includes('Architect 12, Artisan 24, Shepherd 36, Steward 48'));
 assert.equal((html.match(/<text /g)||[]).length,4,'Original report-style white saved-point labels');
 assert(!html.includes('quickchart.io'),'No remote chart service or learner score egress');
 assert.equal(JSON.stringify(report),before,'No score/reflection mutation');
}
assert(journeyDesignIdSnapshot({all:[],latest:[]}).includes('No saved DesignID report'));
console.log('PASS saved native/historical score ring geometry, report palette, explicit missing state and immutable data.');
