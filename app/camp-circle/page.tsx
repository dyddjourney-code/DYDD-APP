import { CampCircleIntroduction } from '@/components/camp-circle-introduction';
import { dyddMainCourseOutline } from '@/lib/journey/dydd-course-outline';
import { designIdCourse } from '@/lib/courses/designid-foundations';
import { spiritualGiftsCourse } from '@/lib/courses/spiritual-gifts-service';
import { facilitatorPlaybookStages } from '@/lib/journey/facilitator-playbook';
import guideContent from '@/lib/circles/field-guide-content.json';
import { testBillingEnabled } from '@/lib/commerce/test-billing-config';

export const dynamic = 'force-dynamic';

export default function CampCirclePage() {
  const curriculum = dyddMainCourseOutline.map(module => ({
    title: module.title, summary: module.summary,
    lessons: module.units.map(unit => ({ title: unit.title, section: unit.section })),
  }));
  const companions = [designIdCourse, spiritualGiftsCourse].map(course => ({
    title: course.title, label: course.slug === "designid-foundations" ? "DesignID assessment + course" : "Spiritual Gifts assessment + course", modules: course.modules.map(module => ({
      title: module.title, lessons: module.lessons.map(lesson => lesson.title),
    })),
  }));
  const guidePreview = {
    preparation: guideContent.steps.map(step => step.title),
    toolkit: guideContent.resources.map(resource => resource.title),
    sessions: facilitatorPlaybookStages.map(stage => stage.title),
    sample: { title: guideContent.steps[0].title, essentials: guideContent.steps[0].essentials, action: guideContent.steps[0].action },
  };
  return <CampCircleIntroduction curriculum={curriculum} companions={companions} guidePreview={guidePreview} testPurchases={testBillingEnabled()} />;
}
