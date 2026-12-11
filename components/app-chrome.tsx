"use client";
import type { ArrivalStatus } from "@/components/base-camp-arrival";
import type { CourseBookSummary } from "@/components/course-book";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ForestNavigation } from "@/components/forest-navigation";
type ChromeProps={children:React.ReactNode;courses:readonly CourseBookSummary[];arrivalStatus:ArrivalStatus|null;sceneReviewEnabled:boolean};
function AppChromeFrame({children,courses,arrivalStatus,sceneReviewEnabled}:ChromeProps) {
 const params=useSearchParams();
 const pathname=usePathname();
 if(pathname==="/pathfinder")return <>{children}</>;
 if(pathname.startsWith("/field-kit/reflections/")&&params.get("notes")==="1")return <>{children}</>;
 if(pathname==="/waypoints"&&params.get("view")==="book")return <>{children}</>;
 if(pathname==="/field-kit"&&params.get("journal")==="1"&&params.get("lane")!=="fruitlife")return <>{children}</>;
 if(pathname!=="/base-camp"&&params.get("lane")==="fruitlife")return <>{children}</>;
 return <ForestNavigation courses={courses} arrivalStatus={arrivalStatus} sceneReviewEnabled={sceneReviewEnabled}>{children}</ForestNavigation>;
}
export function AppChrome({children,courses,arrivalStatus,sceneReviewEnabled}:ChromeProps) {return <Suspense fallback={children}><AppChromeFrame courses={courses} arrivalStatus={arrivalStatus} sceneReviewEnabled={sceneReviewEnabled}>{children}</AppChromeFrame></Suspense>;}
