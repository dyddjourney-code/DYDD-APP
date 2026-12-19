"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { buildPassportBadges, type PassportBadge, type PassportBadgeState } from "@/lib/passport-badges";

import styles from "./dyd-passport-book.module.css";

import { passportInkArtwork } from "@/lib/passport/ink-artwork";

// Keep historical award keys stable; correct only the learner-facing brand label.
const badgeTitle = (badge: PassportBadge) => badge.title === "DYD Journey Started" ? "DYDD Journey Started" : badge.title;

const badgeArtwork = (badge: PassportBadge) => passportInkArtwork[badge.title] ?? badge.image;

const badgeStatusLabel: Record<PassportBadgeState, string> = {
  ahead: "Ahead",
  locked: "Ahead",
  earned: "Earned",
  next: "Ahead",
};

export function DydPassportBook({
  badges = buildPassportBadges({ completedAssessments: [] }),
  firstName: _firstName = "Traveler",
  fieldGuide = false,
}: {
  badges?: PassportBadge[];
  firstName?: string;
  fieldGuide?: boolean;
}) {
  const [selectedTitle, setSelectedTitle] = useState(
    badges.find((badge) => badge.state === "next")?.title ?? badges[0]?.title ?? "",
  );
  const selectedBadge = useMemo(
    () => badges.find((badge) => badge.title === selectedTitle) ?? badges[0],
    [badges, selectedTitle],
  );
  const detailId = useId();
  const bookletId = useId();
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const [page, setPage] = useState(0);
  const [mobile, setMobile] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(max-width: 980px)");
    const update = () => {
      setMobile(query.matches);
      if (!query.matches && !fieldGuide) setDetailOpen(false);
    };
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [fieldGuide]);

  useEffect(() => {
    if (!detailOpen) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus({ preventScroll: true });
    };
  }, [detailOpen]);

  const renderDetailCopy = (badge: PassportBadge) => (
    <>
      <p>{badge.summary}</p>
      <dl>
        <div><dt>Earn it by</dt><dd>{badge.title === "DesignPD" ? "Complete DesignID, then unlock and save the DesignPD report derived from your saved DesignID result. Included in your subscription; there is no separate DesignPD assessment." : badge.earnBy}</dd></div>
        <div><dt>Connected to</dt><dd>{badge.connectedTo.includes("DesignPD") ? "DesignPD · Dig Deeper trail · included in your subscription" : badge.connectedTo}</dd></div>
      </dl>
    </>
  );
  const earnedCount = badges.filter((badge) => badge.state === "earned").length;
  const nextBadge = badges.find((badge) => badge.state === "next") ?? badges.find((badge) => badge.state === "ahead");
  const journeyBadges = badges.filter((badge) => badge.group !== "extension");
  const reflectionNames = ["Architect", "Artisan", "Shepherd", "Steward"];
  const shortTrails = [
    { title: "Spiritual Gifts", titles: ["Spiritual Gifts Assessment", "Spiritual Gifts Course"] },
    { title: "Fruitful Life 360", titles: ["Fruitful Life 360", "Fruitful Life 360 Course"] },
    { title: "DesignID", titles: ["DesignID", ...reflectionNames, "DesignID Course"] },
  ];
  const badgesFor = (titles: string[]) => titles.flatMap((title) => badges.filter((badge) => badge.title === title));
  const deeperBadges = badgesFor(["DesignPD", "DesignPD Course"]);
  const primaryDesignBadge = journeyBadges.find((badge) =>
    ["Architect", "Artisan", "Shepherd", "Steward"].includes(badge.title) && badge.state === "earned",
  );
  const renderBadgeButton = (badge: PassportBadge) => (
    <button
      className={`passport-badge-button ${badge.state} ${selectedBadge?.title === badge.title ? "selected" : ""}`}
      key={badge.title}
      onClick={(event) => {
        setSelectedTitle(badge.title);
        triggerRef.current = event.currentTarget;
        setDetailOpen(true);
      }}
      aria-haspopup="dialog"
      aria-controls={detailId}
      onMouseEnter={() => setSelectedTitle(badge.title)}
      onFocus={() => setSelectedTitle(badge.title)}
      aria-pressed={selectedBadge?.title === badge.title}
      type="button"
    >
      <img src={badgeArtwork(badge)} alt={`${badgeTitle(badge)} badge`} />
      {badge.kind === "course" ? <small className="passport-course-ribbon">Course</small> : null}
      <span>{badgeStatusLabel[badge.state]}</span>
      <strong>{badgeTitle(badge)}</strong>
    </button>
  );

  const mainBadges = journeyBadges.flatMap(badge => {
    if (badge === primaryDesignBadge) return [];
    return badge.title === "DesignID" && primaryDesignBadge ? [badge, primaryDesignBadge] : [badge];
  });
  const chapters = [
    { title: "The main journey", note: "Discover Your Divine Design · your milestones in trail order", badges: mainBadges },
    ...shortTrails.map(trail => ({ title: trail.title, note: "Short trails · the same milestone is earned wherever it appears", badges: badgesFor(trail.titles) })),
    { title: "DesignPD", note: "Dig deeper · included in your subscription. Complete DesignID first; no separate assessment.", badges: deeperBadges },
  ];
  const badgeLeaves = chapters.flatMap(chapter => Array.from({ length: Math.ceil(chapter.badges.length / 4) }, (_, i) => ({ ...chapter, badges: chapter.badges.slice(i * 4, i * 4 + 4) })));
  const leaves = [
    { title: "Your journey, recorded", note: "A field guide to your progress", badges: [] as PassportBadge[], intro: "welcome" },
    { title: "Inside your passport", note: "Your contents & trail guide", badges: [] as PassportBadge[], intro: "contents" },
    ...badgeLeaves.map(leaf => ({ ...leaf, intro: "" })),
  ];
  const spreadSize = mobile ? 1 : 2;
  const spreadCount = Math.ceil(leaves.length / spreadSize);
  const activePage = Math.min(page, spreadCount);
  const visibleLeaves = leaves.slice((activePage - 1) * spreadSize, activePage * spreadSize);
  return (
    <section className={`passport-book ranger-passport ${styles.book}`} id="passport" aria-label="DYDD Passport Book">
      <header className="passport-book-heading">
        <div><p className="section-label">Your field record</p><h2>Passport</h2><p>Badges and milestones gathered along the way.</p></div>
        <button type="button" className="button secondary passport-book-toggle" aria-expanded={expanded} aria-controls={bookletId} onClick={() => setExpanded(!expanded)}>{expanded ? "Close passport" : "Open passport"}<span aria-hidden="true">{expanded ? "−" : "+"}</span></button>
      </header>
      <div id={bookletId} hidden={!expanded} className="passport-book-content">
        <p className="passport-record-notice">A record of your journey—not a way to access courses or assessments.</p>
        {activePage === 0 ? <div className="ranger-passport-cover-spread">
          <div className="ranger-passport-cover"><span className="passport-cover-series">Discover Your Divine Design</span><div className="passport-cover-emblem" aria-hidden="true"><svg viewBox="0 0 120 120" fill="none"><circle cx="60" cy="60" r="53" stroke="currentColor"/><circle cx="60" cy="60" r="46" stroke="currentColor" strokeDasharray="2 5"/><path d="M25 80L49 41l16 25 10-15 23 29H25Zm35-62v14m0 56v14M18 60h14m56 0h14" stroke="currentColor" strokeWidth="2"/></svg></div><p>Ranger field records</p><h3>Passport</h3><span className="passport-cover-rule"/><strong>{_firstName}’s journey</strong><small>Faith · Formation · Purpose</small></div>

        </div> : <div className="ranger-passport-spread" aria-label={mobile ? "Passport page" : "Passport spread"}>
          {visibleLeaves.map((leaf, i) => <article className="ranger-passport-page" key={`${activePage}-${i}`}><header><p className="section-label">Field record · {String((activePage - 1) * spreadSize + i + 1).padStart(2, '0')}</p><h3>{leaf.title}</h3><p>{leaf.note}</p></header>{leaf.intro === "welcome" ? <div className="passport-intro-copy">
            <p>Every stamp remembers a real step in discovering your divine design. Your passport grows as you complete chapters, save reports, and finish courses.</p>
            <div className="passport-progress-record"><strong>{earnedCount}</strong><span>milestones earned</span></div>
            <dl><div><dt>Earned</dt><dd>You have completed the requirements for this milestone.</dd></div><div><dt>Ahead</dt><dd>A step still to come—not a locked door. Select any badge to see its meaning and exactly how it is earned.</dd></div></dl>
            <p><strong>Next marker</strong><br />{nextBadge ? badgeTitle(nextBadge) : "Choose a trail"}</p>
            <p className="passport-intro-note">This is your record, not a course launcher. Use the Journey and Trailheads to continue learning.</p>
          </div> : leaf.intro === "contents" ? <div className="passport-intro-copy">
            <ol className="passport-contents"><li><strong>The main journey</strong><span>Chapter milestones follow the Discover Your Divine Design trail, from orientation through Niche Declared.</span></li><li><strong>Additional reports & courses</strong><span>Spiritual Gifts, Fruitful Life 360, and DesignID short trails record saved results and course completion separately. The same milestone may appear on more than one trail; it is earned only once.</span></li><li><strong>Your DesignID reflection</strong><span>Architect, Artisan, Shepherd, or Steward: only your saved primary reflection is earned. Reflection writing itself is not graded.</span></li><li><strong>DesignPD · Dig deeper</strong><span>A report derived from your saved DesignID result—not a separate assessment. Its course has its own completion badge.</span></li></ol>
            <p className="passport-intro-note">Turn the page for your stamps. Select any one for its overview, requirements, and connected trail.</p>
          </div> : <div className="passport-badge-grid">{leaf.badges.map(renderBadgeButton)}</div>}<footer>DYDD · Ranger passport <span>{(activePage - 1) * spreadSize + i + 1}</span></footer></article>)}
        </div>}
        <nav className="ranger-passport-nav" aria-label="Passport pages"><button type="button" className="button secondary" disabled={activePage === 0} onClick={() => setPage(Math.max(0, activePage - 1))}>Previous</button><span role="status" aria-live="polite">{activePage === 0 ? "Cover" : `${mobile ? "Page" : "Spread"} ${activePage} of ${spreadCount}`}</span><button type="button" className="button secondary" disabled={activePage === spreadCount} onClick={() => setPage(activePage + 1)}>{activePage === 0 ? "Open book" : "Next"}</button></nav>
      {selectedBadge ? (
        <dialog
          ref={dialogRef}
          id={detailId}
          className={`passport-detail-sheet ${styles.detail}`}
          aria-labelledby={`${detailId}-title`}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const stops = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex="0"]'));
            const first = stops[0], last = stops[stops.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
          onCancel={(event) => { event.preventDefault(); setDetailOpen(false); }}
          onClick={(event) => { if (event.target === event.currentTarget) setDetailOpen(false); }}
        >
          <header className="passport-sheet-header">
            <div>
              <span>{badgeStatusLabel[selectedBadge.state]} · Badge details</span>
              <h3 id={`${detailId}-title`}>{badgeTitle(selectedBadge)}</h3>
            </div>
            <button type="button" autoFocus onClick={() => setDetailOpen(false)} aria-label="Close badge details">Close</button>
          </header>
          <div className="passport-sheet-body" tabIndex={0} role="region" aria-label="Badge meaning and requirements" key={selectedBadge.title}>
            <img src={badgeArtwork(selectedBadge)} alt="" />
            <h4>Overview</h4>
            {renderDetailCopy(selectedBadge)}
          </div>
        </dialog>
      ) : null}
      </div>
    </section>
  );
}
