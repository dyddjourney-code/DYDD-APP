"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { JourneySpiritualGiftsSnapshotData } from "@/lib/journey/spiritual-gifts-snapshot";
import styles from "./journey-gifts-snapshot.module.css";

export type JourneyGiftsSnapshotProps = {
  /** Existing server-generated HTML carries the saved-result metadata. */
  snapshotHtml: string;
  /** Optional explicit metadata; otherwise extracted from snapshotHtml. */
  snapshot?: JourneySpiritualGiftsSnapshotData | null;
  /** Parent owns module/lesson visibility: hidden for first two and assessment. */
  variant: "hidden" | "unpack" | "compact";
};

function compactData(html: string): JourneySpiritualGiftsSnapshotData | null {
  const encoded = html.match(/data-gifts-snapshot="([^"]+)"/)?.[1];
  if (!encoded) return null;
  try {
    const data = JSON.parse(decodeURIComponent(encoded));
    return typeof data.date === "string" && typeof data.snapshotHref === "string" && Array.isArray(data.topGifts)
      && data.topGifts.every((gift: unknown) => typeof gift === "string") ? data : null;
  } catch { return null; }
}

/** Compact result reference; the expanded view is the unchanged artifact endpoint. */
export function JourneyGiftsSnapshot({ snapshotHtml, snapshot, variant }: JourneyGiftsSnapshotProps) {
  const data = snapshot === undefined ? compactData(snapshotHtml) : snapshot;
  const params = useSearchParams();
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [opened, setOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const frameCleanup = useRef<(() => void) | null>(null);
  // Only allow the saved artifact route; never embed a third-party URL from data.
  const validHref = data && /^\/api\/artifacts\/[^/?#]+\/download\?view=snapshot$/.test(data.snapshotHref) ? data.snapshotHref : null;
  const url = validHref ? new URL(validHref, "https://dydd.local") : null;
  if (url && params.get("review") && params.get("key")) {
    url.searchParams.set("review", params.get("review")!);
    url.searchParams.set("key", params.get("key")!);
  }
  const href = url ? url.pathname + url.search : null;

  // Native modal supplies inert background and focus containment. Close on lesson
  // changes as well, so a snapshot cannot remain over an unrelated lesson.
  useEffect(() => {
    dialog.current?.close();
    setOpened(false);
    setLoaded(false);
    frameCleanup.current?.();
    frameCleanup.current = null;
  }, [variant, href]);
  useEffect(() => () => frameCleanup.current?.(), []);
  useEffect(() => {
    if (!opened) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [opened]);

  if (variant === "hidden") return null;
  if (!data || !href) return variant === "unpack" ? <section className={styles.summary} aria-label="Your Spiritual Gifts"><h3>Your Spiritual Gifts</h3><p role="status">No completed Spiritual Gifts result is connected yet. Return to Assessment Time to complete your assessment and course. Your existing completed result counts.</p></section> : null;

  const close = () => dialog.current?.close();
  const open = () => {
    setLoaded(false);
    setOpened(true);
    dialog.current?.showModal();
    closeButton.current?.focus();
  };
  const onFrameLoad = () => {
    setLoaded(true);
    frameCleanup.current?.();
    // Keyboard events do not bubble out of an iframe. Keep Escape available even
    // while reading the exact same-origin artifact, without changing its content.
    try {
      const doc = frame.current?.contentDocument;
      const escape = (event: KeyboardEvent) => {
        if (event.key === "Escape") { event.preventDefault(); close(); }
      };
      doc?.addEventListener("keydown", escape);
      frameCleanup.current = () => doc?.removeEventListener("keydown", escape);
    } catch { /* Authentication redirects may be cross-origin; outer close stays available. */ }
  };

  return <>
    {variant === "unpack" ? <section className={styles.summary} aria-label="Your Spiritual Gifts">
      <h3>Your Spiritual Gifts</h3>
      <p className={styles.date}>{data.date}</p>
      {data.topGifts.length ? <ul className={styles.gifts}>{data.topGifts.slice(0, 5).map((gift, index) => <li key={`${index}-${gift}`}>{gift}</li>)}</ul> : <p>Your saved report is connected; individual gift labels are not available in this result version.</p>}
      <button ref={trigger} type="button" className={styles.link} aria-haspopup="dialog" onClick={open}>View Snapshot</button>
    </section> : <p className={styles.compact}><button ref={trigger} type="button" className={styles.link} aria-haspopup="dialog" onClick={open}>Your Spiritual Gifts Snapshot — {data.date}</button></p>}
    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId}
      onClick={event => { if (event.target !== event.currentTarget) return; const bounds = event.currentTarget.getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close(); }}
      onClose={() => { setOpened(false); setLoaded(false); frameCleanup.current?.(); frameCleanup.current = null; trigger.current?.focus({ preventScroll: true }); }}>
      <div className={styles.header}><h2 id={titleId}>Your Spiritual Gifts Snapshot</h2><button ref={closeButton} type="button" className={styles.close} onClick={close}>Close snapshot</button></div>
      {opened ? <div className={styles.viewer}>
        {!loaded ? <p className={styles.loading} role="status">Loading your saved snapshot…</p> : null}
        <iframe ref={frame} className={styles.frame} src={href} title="Saved Spiritual Gifts assessment snapshot" onLoad={onFrameLoad} />
      </div> : null}
    </dialog>
  </>;
}
