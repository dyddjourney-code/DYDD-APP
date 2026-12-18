"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { type Appearance } from '@/lib/profile/appearance';
const Context = createContext<{ appearance: Appearance; apply: (value: Appearance) => void }>({ appearance: 'fieldnotes', apply: () => {} });
export const useAppearance = () => useContext(Context);
export function AppearanceProvider({ initial, children }: { initial: Appearance; children: ReactNode }) {
  const [appearance, setAppearance] = useState(initial);
  const router = useRouter();
  function apply(value: Appearance) { document.documentElement.dataset.appearance = value; setAppearance(value); }
  useEffect(() => { apply(initial); }, [initial]);
  // Re-check authoritative account storage after returning from another device/tab.
  // No shared browser cache: one user's selection never leaks into another account.
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') router.refresh(); };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => { document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); };
  }, [router]);
  return <Context.Provider value={{ appearance, apply }}>{children}</Context.Provider>;
}
