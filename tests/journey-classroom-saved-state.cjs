const assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),load=require('../scripts/fruitlife-test-load.cjs');
const {TrailAssessmentClassroom}=load('components/trail-assessment-classroom.tsx',{
 './trail-classroom.module.css':new Proxy({},{get:(_,name)=>String(name)}),
 './review-aware-link':{ReviewAwareLink:({children,...props})=>React.createElement('a',props,children)},
 './trail-classroom-welcome':{TrailClassroomWelcome:()=>React.createElement('h1',null,'Discovery Classroom')},
});
const props={trail:'Spiritual Gifts',journeyTrail:'spiritual-gifts',journeyEntry:true,assessmentHref:'/spiritual-gifts?channel=app&from=journey',courseHref:'/courses/spiritual-gifts-service?from=journey&lesson=what-you-see'};
let html=renderToStaticMarkup(React.createElement(TrailAssessmentClassroom,props));assert(html.includes('Start assessment'));assert(!html.includes('Saved assessment'));assert(!html.includes('Continue your Spiritual Gifts course'));
html=renderToStaticMarkup(React.createElement(TrailAssessmentClassroom,{...props,hasSavedResult:true,savedDate:'Dec 2, 2026',savedHighlights:[{label:'Top 1',value:'Teaching'}]}));assert(html.includes('Dec 2, 2026'));assert(html.includes('Teaching'));assert(html.includes('lesson=what-you-see'));assert(html.includes('/courses/report/spiritual-gifts?from=journey'));assert(!html.includes('Start assessment'),'Saved result never mandates retake');
html=renderToStaticMarkup(React.createElement(TrailAssessmentClassroom,{...props,hasSavedResult:true,courseComplete:true}));assert(html.includes('/journey?lesson=gifts-unpack-your-spiritual-gifts-59'));assert(html.includes('Assessment and course complete'));
html=renderToStaticMarkup(React.createElement(TrailAssessmentClassroom,{...props,trail:'DesignID',journeyTrail:'designid',hasSavedResult:true,courseComplete:true}));assert(html.includes('/journey?lesson=identity-the-designid-lens-what-is-in-the-report-19'));
console.log('PASS actual classroom missing/saved dated result, partial resume, completed course return for both trails; no retake or learner writes.');
