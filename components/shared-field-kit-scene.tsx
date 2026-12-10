"use client";
import { FieldKitHutNature } from "./field-kit-hut-nature";
import { TrailSceneDetails } from "./trail-scene-details";
export const sharedFieldKitImage = "/brand/trail-world/gifts-2.webp";
export type FieldKitCourse = "journey" | "gifts" | "designpd";
/** All three stops retain the approved Spiritual Gifts camera, book and nature. */
export function SharedFieldKitScene({course,learnerName}:{course:FieldKitCourse;learnerName?:string}) {
 const title = course === "journey" ? "DYDD Journey" : course === "designpd" ? "DesignPD" : "Spiritual Gifts";
 return <div data-shared-field-kit={course}><div data-shared-field-kit-art aria-hidden="true" style={{position:"fixed",inset:0,zIndex:-1,backgroundImage:`url("${sharedFieldKitImage}")`,backgroundSize:"cover",backgroundPosition:"center",pointerEvents:"none"}}/><FieldKitHutNature/><TrailSceneDetails trail="gifts" moduleIndex={1} learnerName={learnerName} reportTitle={title} fieldKitCourse={course}/></div>;
}

export { HutBookMount } from "./trail-scene-details";
