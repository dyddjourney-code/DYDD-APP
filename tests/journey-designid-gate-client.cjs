const assert=require('node:assert/strict'),load=require('../scripts/fruitlife-test-load.cjs');
let state;
const {useCourseProgress}=load('components/course-progress.tsx',{
 react:{useState:initial=>[initial===null?state:initial,()=>{}],useEffect:()=>{},useCallback:fn=>fn,useRef:current=>({current})},
 './anonymous-course-review':{useAnonymousCourseReview:()=>false},
});
const slugs=['early','identity-assessment-time-designid','later'];
state={completed:['later'],awards:[],legacyComplete:true,complete:true,signedIn:true,journeyAssessmentRequired:true,journeyAssessmentComplete:false,journeyAssessmentLessonSlug:slugs[1]};
let p=useCourseProgress('discover-your-divine-design',slugs);
assert.equal(p.canVisit('later'),false,'Saved/legacy completion cannot bypass');
assert.equal(p.canComplete('later'),false);
assert.equal(p.canVisit(slugs[1]),true,'Assessment fallback accessible even without sequential progress');
assert.equal(p.canComplete('early'),true);
state={...state,journeyAssessmentComplete:true};p=useCourseProgress('discover-your-divine-design',slugs);assert.equal(p.canVisit('later'),true);
state={...state,journeyAssessmentComplete:false,reviewAllLessons:true,completionAllowed:false};p=useCourseProgress('discover-your-divine-design',slugs);assert.equal(p.canVisit('later'),true);assert.equal(p.canComplete('later'),false,'Review remains read only');
state={completed:[],awards:[],signedIn:true,legacyComplete:true,assessmentRequired:true,assessmentComplete:false,reviewAllLessons:true};
p=useCourseProgress('spiritual-gifts-service',slugs);assert.equal(p.canVisit('early'),true);assert.equal(p.canVisit('later'),false,'Gifts index-zero gate unchanged for owner review');
console.log('PASS client legacy/previous completion boundary, assessment fallback, genuine evidence unlock, read-only review and unchanged Gifts.');

state={completed:['early','identity-assessment-time-designid','later'],awards:[],legacyComplete:false,complete:false,signedIn:true,journeyAssessmentRequired:true,journeyAssessmentComplete:true,journeyGiftsRequired:true,journeyGiftsComplete:false};
const giftsSlugs=['early','identity-assessment-time-designid','later','gifts-assessment-time-spiritual-gifts','gifts-unpack'];
p=useCourseProgress('discover-your-divine-design',giftsSlugs);assert.equal(p.canVisit('gifts-assessment-time-spiritual-gifts'),true);assert.equal(p.canVisit('gifts-unpack'),false);assert.equal(p.canComplete('gifts-unpack'),false);
state={...state,legacyComplete:true,completed:[...state.completed,'gifts-unpack']};p=useCourseProgress('discover-your-divine-design',giftsSlugs);assert.equal(p.canVisit('gifts-unpack'),false,'Historical progress cannot bypass new independent Gifts prerequisite');
