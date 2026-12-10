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
import "./lesson-reading-review.css";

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
  // A later camp GET refreshes this projection across cached client layouts.
  const sceneReviewEnabled = await sandbox2SceneReviewEnabled();
  const arrivalStatus = await getArrivalStatus().catch(() => null);
  // Project public metadata on the server; never bundle gated lesson bodies with the book.
  const courseBook=allCourseSummaries.map(({slug,title,description,hrefBase,logo})=>({slug,title,description,hrefBase,logo}));
  return (
    <html lang="en">
      <body>
        <AnonymousCourseReviewProvider enabled={await anonymousCourseReview()}><AppChrome sceneReviewEnabled={sceneReviewEnabled} courses={courseBook} arrivalStatus={arrivalStatus}>{children}</AppChrome></AnonymousCourseReviewProvider>
      </body>
    </html>
  );
}
