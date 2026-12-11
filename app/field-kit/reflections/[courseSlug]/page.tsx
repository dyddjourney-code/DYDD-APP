import styles from "./reflection-notes.module.css";
import { previewParams } from "@/lib/reflections/preview";
import { withReviewQuery, type ReviewSearchParams } from "@/lib/review/heather";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { learningCourses } from "@/lib/courses/course-catalog";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getReflectionExperience } from "@/lib/reflections/catalog";
import { ReflectionCourseShell } from "@/components/reflection-course-shell";
import { ReflectionWorkbook } from "@/components/reflection-session";
export const dynamic = "force-dynamic";
export default async function ReflectionWorkbookPage({
  params, searchParams,
}: {
  searchParams: Promise<ReviewSearchParams & { notes?: string; round?: string; view?: string }>;
  params: Promise<{
    courseSlug: string;
  }>;
}) {
  const { courseSlug } = await params;
  const query = await searchParams as ReviewSearchParams & { notes?: string; round?: string; view?: string };
  const embedded = query.notes === "1";
  const preview = previewParams(query);
  const path = (href: string) => withReviewQuery(href, preview);
  const s = await createSupabaseServerClient();
  const {
    data: { user },
  } = await s.auth.getUser();
  if (!user && !preview)
    redirect(
      `/login?next=${encodeURIComponent(`/field-kit/reflections/${courseSlug}`)}`,
    );
  const experience = getReflectionExperience(courseSlug);
  if (!experience) notFound();
  // Retire the old archive UI, not its records. Existing deep links open the
  // equivalent notebook over the same map, preserving the dated round.
  if(!embedded){
    const ids:Record<string,string>={"discover-your-divine-design":"dydd-journey","designid-foundations":"designid","spiritual-gifts-service":"spiritual-gifts","designpd-alignment":"designpd","fruitlife-360-formation":"fruitlife-360"};
    const q=new URLSearchParams({scene:"fieldnotes",trail:ids[courseSlug],view:"reflections"});
    for(const key of ["review","key","round"] as const)if(query[key])q.set(key,query[key]!);
    if(query.view==="discussion")q.set("discussion","1");
    redirect(`/base-camp?${q}`);
  }
  const journey = courseSlug === "discover-your-divine-design";
  const logo =
    learningCourses.find((course) => course.slug === courseSlug)?.logo ??
    "/brand/tools/designid-logo.webp";
  return (
    <main data-field-notes-embedded={embedded || undefined} className={`${styles.notes} journey-shell reflection-notebook-page${embedded ? " field-notes-embedded" : " hq-standalone-page"}`}>
      <header
        className={`reflection-notebook-hero${journey ? " reflection-notebook-hero-journey" : ""}`}
      >
        {!embedded ? <img
          className="reflection-notebook-art"
          src={journey ? "/brand/dydd-journey-road-cartoon-hero.png" : logo}
          alt={
            journey
              ? "An illustrated trail winding through the Discover Your Divine Design journey"
              : `${experience.title} course logo`
          }
        /> : null}
        <div>
          <p className="eyebrow">Field Notes · Saved reflections</p>
          <h1>{journey ? "Your Journey reflections" : experience.title}</h1>
          <p className="lede">
            {journey ? "Your latest saved Journey writing, in the same workbook you use in the course. Earlier reflections are kept below." : "Read your latest saved answers. Edit when you’re ready; earlier reflections remain yours to revisit."}
          </p>
        </div>
      </header>
      {preview ? <p className="notice">Owner preview · {preview.review === "heather" ? "Heather" : "John"} workbook. Your preview reflections are saved here separately from learner accounts. No additional sign-in is needed.</p> : null}
      {journey && <p className="notice">Shape a private, living declaration from your saved writing. <Link href="/pathfinder" target="_top">Open Pathfinder →</Link></p>}
      <ReflectionCourseShell courseSlug={courseSlug}>
        <ReflectionWorkbook />
      </ReflectionCourseShell>
      <footer className="reflection-notes-footer">
        <Link target={embedded ? "_top" : undefined} href={path(`${experience.href}?scene=classroom&map=open`)}>Return to course</Link>
      </footer>
    </main>
  );
}
