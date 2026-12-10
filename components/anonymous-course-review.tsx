"use client";
import { createContext, useContext, type ReactNode } from 'react';
const Context = createContext(false);
export const useAnonymousCourseReview = () => useContext(Context);
export function AnonymousCourseReviewProvider({enabled, children}:{enabled:boolean;children:ReactNode}) {
 return <Context.Provider value={enabled}>{children}</Context.Provider>;
}
