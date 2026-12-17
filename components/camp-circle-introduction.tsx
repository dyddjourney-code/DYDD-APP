'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ReviewAwareLink } from './review-aware-link';
import { ContextualPurchases } from './contextual-purchases';
import s from './camp-circle-introduction.module.css';

type GuidePreview = { preparation: string[]; toolkit: string[]; sessions: string[]; sample: { title: string; essentials: { title: string; paragraphs: string[] }[]; action: string } };
type Module = { title: string; summary: string; lessons: { title: string; section: string }[] };
type Companion = { title: string; label: string; modules: { title: string; lessons: string[] }[] };
const formats = [
  { name: 'Couple', people: '2 people', text: 'Listen well, understand your differences, and put your discoveries into practice together.', price: '$5 once', note: 'For one saved two-person Circle.', action: 'Plan a Couples Circle' },
  { name: 'Small Group', people: '3–19 people', text: 'Gather friends, a home group, or a ministry team for honest conversation and encouragement.', price: '$20 / month', note: 'Circle Leadership · additional to Personal.', action: 'Plan a Small Group' },
  { name: 'Class', people: '20–49 people', text: 'Guide a church class through the same journey, with space for each person’s own discovery.', price: '$20 / month', note: 'Circle Leadership · additional to Personal.', action: 'Plan a Class' },
  { name: 'Cohort', people: '50+ people', text: 'Plan a larger gathering with capacity approved for that specific Circle.', price: 'Approval required', note: 'Personal + Circle Leadership still apply.', action: 'Plan a Cohort' },
];
const previews = [
  { image: 'field-guide.webp', title: 'Lead with the next gathering in view.', label: 'Field Guide', detail: 'Preparation, discussion prompts, a gathering flow, and help when conversation needs care. Open a readable sample.', caption: 'Sample plan in the real Field Guide. No learner records or progress.' },
  { image: 'my-circles.webp', title: 'One place to gather and prepare.', label: 'My Circles', detail: 'Your Circle, its next gathering, assigned lessons, and leader tools stay together. Each person keeps their own Journey.', caption: 'Sample plan in the real My Circles workspace. No live members or results.' },
  { image: 'sessions.webp', title: 'A shared path. A pace that fits.', label: 'Eight session guides', detail: 'Move from foundations through Identity, Expertise, Story, Desire, Spiritual Gifts, Niche, and commissioning. Adjust your meetings without losing the thread.', caption: 'Actual hosted Field Guide, cropped to remove account and Circle details. Session sequence, not completion progress.' },
];

function DetailDialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  return <dialog className={s.dialog} ref={dialog} role="dialog" aria-modal="true" aria-label={title} onCancel={event => { if (event.target !== event.currentTarget) return; event.preventDefault(); onClose(); }} onKeyDown={event => { if (event.key !== "Escape") return; event.preventDefault(); event.stopPropagation(); const inner = event.currentTarget.querySelector<HTMLDialogElement>('dialog[open]'); if (inner) { inner.dispatchEvent(new Event('cancel', { cancelable: true })); return; } onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={s.dialogHeading}><h2>{title}</h2><button type="button" autoFocus onClick={onClose}>Close <span aria-hidden="true">×</span></button></div>
    <div className={s.dialogBody}>{children}</div>
  </dialog>;
}

export function CampCircleIntroduction({ curriculum, companions, guidePreview, testPurchases }: { curriculum: Module[]; companions: Companion[]; guidePreview: GuidePreview; testPurchases: boolean }) {
  const [panel, setPanel] = useState<'included' | 'questions' | 'privacy' | 'prices' | 'sample' | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  function openPanel(next: 'included' | 'questions' | 'privacy' | 'prices' | 'sample') { opener.current = document.activeElement as HTMLElement | null; setPanel(next); }
  function closePanel() { const trigger = opener.current; setPanel(null); requestAnimationFrame(() => trigger?.focus({ preventScroll: true })); }
  const [preview, setPreview] = useState(0);
  const [imageError, setImageError] = useState(false);
  const current = previews[preview];
  function changePreview(index: number) { setPreview(index); setImageError(false); }
  return <main className={s.page} data-camp-circle-introduction>
    <header className={s.hero}>
      <div><h1>Camp Circles</h1><p className={s.tagline}>Do life together.</p><p className={s.designed}>Designed for the main DYDD Journey.</p></div>
      <ReviewAwareLink className={s.quietLink} href="/camp-circle/my-circles">My Circles <span aria-hidden="true">↗</span></ReviewAwareLink>
    </header>

    <section className={s.intro} aria-labelledby="circle-introduction">
      <div><p className={s.kicker}>Purpose takes shape in everyday life</p><h2 id="circle-introduction">Discover your design.<br />Walk it out together.</h2></div>
      <div className={s.introCopy}><p>A Camp Circle brings your people through Discover Your Divine Design—with personal lessons and reflection between gatherings, then conversation, prayer, and encouragement together.</p><p>Notice the gifts in one another. Bring what you discover into your relationships, work, and service. Keep taking the next faithful step.</p><div className={s.actions}><a className={s.primary} href="#choose-circle">Find your Circle <span aria-hidden="true">↓</span></a><button className={s.textButton} onClick={() => openPanel('included')}>See what’s included <span aria-hidden="true">+</span></button></div></div>
    </section>

    <section className={s.experience} aria-labelledby="circle-experience">
      <div className={s.experienceCopy}><p className={s.kicker}>Inside the experience</p><h2 id="circle-experience">{current.title}</h2><p>{current.detail}</p><p className={s.leaderNote}><strong>You don’t need every answer.</strong> The Field Guide supports your preparation and all eight sessions, with a Leader Toolkit close at hand.</p>
      <div className={s.carouselControls} role="group" aria-label="Experience previews">{previews.map((item, index) => <button key={item.label} type="button" aria-pressed={preview === index} onClick={() => changePreview(index)}>{item.label}</button>)}</div>
      </div>
      <figure className={s.preview}><button className={s.previewImage} onClick={() => openPanel('sample')} aria-label={`Enlarge ${current.label} preview`}>{imageError ? <span>Preview image unavailable. Open the sample to read the Field Guide.</span> : <img src={`/brand/camp-circles/previews/${current.image}`} alt={`${current.label}: actual application interface with identifying details excluded`} onError={() => setImageError(true)} width={1200} height={800} /> }<span className={s.enlarge}>Enlarge preview ↗</span></button><figcaption aria-live="polite">{current.caption}</figcaption></figure>
    </section>

    <section id="choose-circle" className={s.choose} aria-labelledby="choose-circle-title">
      <div className={s.sectionHeading}><div><p className={s.kicker}>Choose your people. Set your rhythm.</p><h2 id="choose-circle-title">Make room for a Circle.</h2></div><p>Each person, including the leader, needs their own active Personal membership: <strong>$10/month</strong> <span>($5/month with DC3).</span> Existing members don’t buy it again.</p></div>
      <div className={s.formats}>{formats.map(format => <article className={s.format} key={format.name}><div className={s.formatName}><h3>{format.name}</h3><span>{format.people}</span></div><p>{format.text}</p><div className={s.formatBottom}><p className={s.price}>{format.price}<small>{format.note}</small></p><ReviewAwareLink className={s.startLink} href="/camp-circle/my-circles#start-circle">{format.action} <span aria-hidden="true">↗</span></ReviewAwareLink></div></article>)}</div>
      <div className={s.priceNote}><p>Leadership covers your Small Groups and Classes. Its next renewal drops to $10/month with 10–19 qualifying paid accepted participants, or $0 with 20+. Personal stays separate; Cohort capacity needs approval.</p><button className={s.textButton} onClick={() => openPanel('prices')}>{testPurchases ? 'Check access & purchase options' : 'Membership & pricing details'} <span aria-hidden="true">↗</span></button></div>
      <p className={s.startNote}>Each choice opens My Circles, where you select your format. Start with a plan, choose dates and a sustainable rhythm, then invite your people through the existing account and access checks. Already invited? Use your invitation link.</p>
    </section>

    <footer className={s.footer}><p>Your personal reflections stay yours. Sharing is always a choice. <button onClick={() => openPanel('privacy')}>Privacy details</button></p><button className={s.resourceButton} onClick={() => openPanel('questions')}>Circle questions & leader resources <span aria-hidden="true">+</span></button></footer>

    {panel === 'included' && <DetailDialog title="A full Journey, walked together" onClose={closePanel}><p className={s.modalIntro}>Personal learning gives your gatherings depth. These are the modules and lessons in the current main DYDD Journey—not a separate short-course Circle.</p><div className={s.curriculumLayout}><div><h3>Main DYDD Journey</h3>{curriculum.map((module, index) => <details className={s.module} key={module.title}><summary><span>{String(index + 1).padStart(2, '0')}</span>{module.title}<small>{module.lessons.length} lessons</small></summary><p>{module.summary}</p><ol>{module.lessons.map((lesson, i) => <li key={i}>{lesson.title}</li>)}</ol></details>)}</div><aside className={s.includedAside}><h3>Alongside your Journey</h3>{companions.map(course => <details className={s.module} key={course.title}><summary>{course.label}</summary><p><strong>{course.title}</strong> · Assessment + supporting course, available in your Personal membership.</p>{course.modules.map(module => <div key={module.title}><h4>{module.title}</h4><ul>{module.lessons.map(lesson => <li key={lesson}>{lesson}</li>)}</ul></div>)}</details>)}<details className={s.module}><summary>Leaders Guide</summary><p>The Circle Field Guide includes launch preparation, eight session guides, and the Leader Toolkit.</p><h4>Before you launch</h4><ul>{guidePreview.preparation.map(title => <li key={title}>{title}</li>)}</ul><h4>Eight session guides</h4><ol>{guidePreview.sessions.map(title => <li key={title}>{title}</li>)}</ol><h4>Leader Toolkit</h4><ul>{guidePreview.toolkit.map(title => <li key={title}>{title}</li>)}</ul></details></aside></div></DetailDialog>}
    {panel === 'sample' && <DetailDialog title={`${current.label} · readable preview`} onClose={closePanel}><p>{current.caption}</p><img className={s.enlargedImage} src={`/brand/camp-circles/previews/${current.image}`} alt={`Enlarged ${current.label} application screenshot`} /><section className={s.guideReading}><p className={s.kicker}>Read a sample · actual Field Guide content</p><h3>{guidePreview.sample.title}</h3>{guidePreview.sample.essentials.map(article => <div key={article.title}><h4>{article.title}</h4>{article.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div>)}<p><strong>Try this:</strong> {guidePreview.sample.action}</p></section></DetailDialog>}
    {panel === 'prices' && <DetailDialog title="Membership & Circle access" onClose={closePanel}><p>Personal is $10/month, or $5/month with DC3. Every participant and leader needs their own membership. DC3 does not discount Leadership or the one-time Couples unlock.</p><p>Circle Leadership is an additional $20/month. Distinct qualifying paid, accepted participants count once toward your next renewal: $10/month at 10–19, $0 at 20+. Pending invitations, trials, free grants, expired access, your own account, and Couples memberships do not qualify. A participant credits one leader at a time.</p><p>The $5 one-time Couples unlock is bound to one saved two-person Circle and its intended partner. It does not unlock another couple, extra seats, or general group creation. Set up the saved Circle first.</p>{testPurchases ? <ContextualPurchases area="circles" /> : <ReviewAwareLink className={s.primary} href="/hq#purchases">Personal membership in Base Camp</ReviewAwareLink>}</DetailDialog>}
    {panel === 'privacy' && <DetailDialog title="Your Journey stays yours" onClose={closePanel}><p>Circles are invitation-only, not a public directory. Each person signs in with their own account and accepts their email-bound invitation.</p><p>Private reflections, full reports, and discussion reminders stay private by default. Choose people visibility and insight sharing separately in each Circle. Being married or leading a Circle does not grant access to another person’s private workbook.</p><p>Small Group and Class Callouts share only a question or request you explicitly submit for that session, lesson, and prompt. Cohorts collect unique-person topic counts, not written submissions; sub-Circle writing is not aggregated into a Cohort.</p><p>Couples can see saved DesignID capacity and Spiritual Gifts only when both accepted partners consent. Full private reports and DesignPD are not included in that shared view. You can withdraw your sharing choice.</p></DetailDialog>}
    {panel === 'questions' && <DetailDialog title="Circle questions & leader resources" onClose={closePanel}><div className={s.questions}>
      <details open><summary>What am I committing to?</summary><p>An eight-session path with personal learning, reflection, conversation, and prayer. Meet weekly, every other week, or at a pace that fits your people. Session 7 brings your design together; session 8 is for declarations, commissioning, and next steps. Fewer or more meetings can combine or spread lessons without pretending the eight guides have changed.</p></details>
      <details><summary>Do I need to be an expert to lead?</summary><p>No. Prepare, welcome people, introduce the main idea, ask thoughtful questions, and make room for each voice. Guide discovery; don’t assign someone else’s purpose. The Field Guide offers launch preparation, all eight session guides, and a practical Leader Toolkit.</p><p>Use your gatherings for conversation and encouragement. Social chat and messaging are not included.</p></details>
      <details><summary>What should I prepare before starting?</summary><p>Choose who to invite, where to gather, a start date, and a rhythm you can sustain. Save your plan in My Circles. Each person, including you, needs their own Personal membership; the Couple or Leadership unlock is separate.</p></details>
      <details><summary>Do participants need Circle Leadership?</summary><p>No. An accepted invitation and an active Personal membership open participant My Circles. You can participate in several Circles and lead another; one Circle does not expose another’s activity.</p></details>
      <details><summary>What happens if I cancel Leadership?</summary><p>Full tools remain through your paid period. At period end, no new Circles, participants, or invitations can be added. A 30-day transition allows existing work, renewal, or transfer to an accepted subscribed leader. After that, group activity pauses and records become read-only. Your records and personal work are preserved; renewal restores operation. The one-time Couples unlock is separate.</p></details>
      <details><summary>How do Cohorts and larger rosters work?</summary><p>Request owner approval with your organization, purpose, enrollment, and launch plan. Approval covers one specific Cohort and seat cap, not free membership or simultaneous assessment/report processing capacity. Validate and deduplicate the CSV roster before controlled email-bound invitations. The organizer occupies one seat; pending invitations reserve seats.</p><p>Account-wide creation and invitation budgets apply. Deleting a Circle does not reset creation counters. Higher account allowances do not approve a new Cohort or increased seat cap.</p></details>
      <details><summary>Where do I find pricing and privacy details?</summary><p>Prices and Personal membership requirements are shown beside the Circle choices. Close this resource and use “{testPurchases ? "Check access & purchase options" : "Membership & pricing details"}” for your existing account’s membership details, or “Privacy details” for exact sharing choices.</p></details>
      <ReviewAwareLink className={s.startLink} href="/contact">Get help planning your Circle ↗</ReviewAwareLink>
    </div></DetailDialog>}
  </main>;
}
