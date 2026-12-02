"use client";
import type { ArrivalStatus } from "@/components/base-camp-arrival";
import type { CourseBookSummary } from "@/components/course-book";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { ForestNavigation } from "@/components/forest-navigation";
type ChromeProps={children:React.ReactNode;courses:readonly CourseBookSummary[];arrivalStatus:ArrivalStatus|null};
function AppChromeFrame({children,courses,arrivalStatus}:ChromeProps) {
 const params=useSearchParams();
 if(usePathname()!=="/base-camp"&&params.get("lane")==="fruitlife")return <>{children}</>;
 return <ForestNavigation courses={courses} arrivalStatus={arrivalStatus}>{children}</ForestNavigation>;
}
export function AppChrome({children,courses,arrivalStatus}:ChromeProps) {return <Suspense fallback={children}><AppChromeFrame courses={courses} arrivalStatus={arrivalStatus}>{children}</AppChromeFrame></Suspense>;}
