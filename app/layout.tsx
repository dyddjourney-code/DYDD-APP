import { headers } from "next/headers";
import { AppearanceProvider } from '@/components/appearance-provider';
import { appearanceKey, resolveAppearance } from '@/lib/profile/appearance';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { anonymousCourseReview } from "@/lib/trails/anonymous-review";
import { AnonymousCourseReviewProvider } from "@/components/anonymous-course-review";
import { sandbox2SceneReviewEnabled } from "@/lib/basecamp/scene-review";
import { getArrivalStatus } from "@/lib/basecamp/arrival-status";
import type { Metadata } from "next";
import { allCourseSummaries } from "@/lib/courses/course-catalog";
import { AppChrome } from "@/components/app-chrome";
import "./globals.css";
import "./field-guide.css";
import "./forest.css";
import "./game.css";
import "./environments.css";
import "./destination-rooms.css";
import "./course-walkthrough.css";
import "./appearance.css";
import "./appearance-surfaces.css";
import "./lesson-reading-review.css";
import "./appearance-course-lanes.css";

export const metadata: Metadata = {
  title: "DYDD — Sandbox 2",
  robots: { index: false, follow: false },
  description:
    "A course and companion platform for Discover Your Divine Design.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await createSupabaseServerClient().then(db => db.auth.getUser()).then(result => result.data.user).catch(() => null);
  const appearance = resolveAppearance(user?.user_metadata?.[appearanceKey]);
  // A later camp GET refreshes this projection across cached client layouts.
  const sceneReviewEnabled = await sandbox2SceneReviewEnabled();
  const arrivalStatus = await getArrivalStatus().catch(() => null);
  // Project public metadata on the server; never bundle gated lesson bodies with the book.
  const courseBook=allCourseSummaries.map(({slug,title,description,hrefBase,logo})=>({slug,title,description,hrefBase,logo}));
  return (
    <html lang="en" data-appearance={appearance} data-appearance-scope={(await headers()).get("x-dydd-appearance-scope") === "reader" ? "reader" : undefined}>
      <body>
        <AppearanceProvider initial={appearance}><AnonymousCourseReviewProvider enabled={await anonymousCourseReview()}><AppChrome sceneReviewEnabled={sceneReviewEnabled} courses={courseBook} arrivalStatus={arrivalStatus}>{children}</AppChrome></AnonymousCourseReviewProvider></AppearanceProvider>
      </body>
    </html>
  );
}
