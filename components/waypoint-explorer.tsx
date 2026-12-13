"use client";

import styles from "./waypoints-overlook.module.css";
import { formatWaypointScripture } from "@/lib/waypoints/scripture-format";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";

type Waypoint = {
  id: string;
  title: string;
  date: string;
  category: string;
  scripture: string;
  scriptureText: string;
  scriptureTranslation: string;
  scriptureAttribution: string;
  tags: string[];
  excerpt: string;
  body: string[];
  reflection: string;
};

type WaypointExplorerProps = {
  categories: string[];
  currentId: string;
  initialSubscribeEmail?: string;
  initialSubscribeMessage?: string;
  initialSubscribeState?: "idle" | "success";
  previousId: string;
  waypoints: Waypoint[];
};

export function WaypointExplorer({
  categories,
  currentId,
  initialSubscribeEmail = "",
  initialSubscribeMessage = "Receive the weekly DYDD Waypoint every Friday at 8:00 AM Eastern.",
  initialSubscribeState = "idle",
  previousId,
  waypoints,
}: WaypointExplorerProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedId, setSelectedId] = useState(currentId);
  const [subscribeEmail, setSubscribeEmail] = useState(initialSubscribeEmail);
  const [subscribeState, setSubscribeState] = useState<
    "idle" | "loading" | "success" | "error"
  >(initialSubscribeState);
  const [subscribeMessage, setSubscribeMessage] = useState(
    initialSubscribeMessage,
  );

  const selectedWaypoint =
    waypoints.find((waypoint) => waypoint.id === selectedId) ?? waypoints[0];
  const currentWaypoint =
    waypoints.find((waypoint) => waypoint.id === currentId) ?? waypoints[0];
  const previousWaypoint =
    waypoints.find((waypoint) => waypoint.id === previousId) ?? waypoints[1];

  const visibleWaypoints = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return waypoints.filter((waypoint) => {
      const matchesCategory =
        category === "All" || waypoint.category === category;
      const searchable = [
        waypoint.title,
        waypoint.date,
        waypoint.category,
        waypoint.scripture,
        waypoint.excerpt,
        ...waypoint.tags,
      ]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchable.includes(normalizedQuery);
    });
  }, [category, query, waypoints]);

  const similarWaypoints = useMemo(() => {
    const selectedTags = new Set([
      selectedWaypoint.category,
      ...selectedWaypoint.tags,
    ]);

    return waypoints
      .filter((waypoint) => waypoint.id !== selectedWaypoint.id)
      .filter((waypoint) =>
        [waypoint.category, ...waypoint.tags].some((tag) =>
          selectedTags.has(tag),
        ),
      );
  }, [selectedWaypoint, waypoints]);

  function categoryClass(categoryName: string) {
    return `waypoint-category-chip waypoint-category-${categoryName
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}`;
  }

  function selectWaypoint(id: string) {
    setSelectedId(id);
  }

  async function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubscribeState("loading");
    setSubscribeMessage("Saving your subscription...");

    try {
      const response = await fetch("/api/waypoints/subscribe", {
        body: JSON.stringify({
          email: subscribeEmail,
          source: "fireside_waypoints",
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        setSubscribeState("error");
        setSubscribeMessage(payload.message ?? "We could not save that email yet.");
        return;
      }

      setSubscribeState("success");
      setSubscribeMessage(
        payload.message ??
          "You're subscribed. The next Waypoint releases Friday at 8:00 AM Eastern.",
      );
    } catch {
      setSubscribeState("error");
      setSubscribeMessage("Connection issue. Try again in a moment.");
    }
  }

  async function handleUnsubscribe() {
    if (!subscribeEmail) {
      return;
    }

    setSubscribeState("loading");
    setSubscribeMessage("Updating your subscription...");

    try {
      const response = await fetch("/api/waypoints/unsubscribe", {
        body: JSON.stringify({ email: subscribeEmail }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        message?: string;
      };

      if (!response.ok) {
        setSubscribeState("error");
        setSubscribeMessage(
          payload.message ?? "We could not update that subscription yet.",
        );
        return;
      }

      setSubscribeState("idle");
      setSubscribeEmail("");
      setSubscribeMessage(
        payload.message ??
          "You're unsubscribed from weekly DYDD Waypoint emails.",
      );
    } catch {
      setSubscribeState("error");
      setSubscribeMessage("Connection issue. Try again in a moment.");
    }
  }

  return (
    <div className={styles.explorer}>
      <article className="waypoint-display-card" data-waypoint-id={selectedWaypoint.id}>
        <div className="waypoint-card-topline">
          <span>
            {selectedWaypoint.id === currentId
              ? "Current Waypoint"
              : "Selected Waypoint"}
          </span>
          <span>{selectedWaypoint.date}</span>
        </div>

        <div className="waypoint-display-heading">
          <div>
            <p className={categoryClass(selectedWaypoint.category)}>
              {selectedWaypoint.category}
            </p>
            <h2>{selectedWaypoint.title}</h2>
            <p className="waypoint-scripture">{selectedWaypoint.scripture}</p>
          </div>
        </div>

        <div className="waypoint-body">
          {selectedWaypoint.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <section className="waypoint-scripture-passage" aria-label="Scripture passage">
          <h3>{selectedWaypoint.scripture}</h3>
          <blockquote>{formatWaypointScripture(selectedWaypoint.scriptureText)}</blockquote>
          <p className="waypoint-scripture-attribution">{selectedWaypoint.scriptureAttribution}</p>
        </section>

        <div className="waypoint-lower-row">
          <div className="waypoint-reflection-box">
            <strong>For your design:</strong>
            <span>{selectedWaypoint.reflection}</span>
          </div>
        </div>

        <div className="waypoint-tag-row">
          {selectedWaypoint.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </article>

      <div className="waypoint-quick-actions" aria-label="Waypoint shortcuts">
        <button
          className={
            selectedWaypoint.id === currentId
              ? "waypoint-current-button is-active"
              : "waypoint-current-button"
          }
          aria-pressed={selectedWaypoint.id === currentId}
          onClick={() => selectWaypoint(currentId)}
          type="button"
        >
          <span>Current week</span>
          <strong>
            {currentWaypoint.title}
          </strong>
          <small>{currentWaypoint.scripture}</small>
          <small>{currentWaypoint.date}</small>
        </button>
        {previousWaypoint ? (
          <button
            className={
              selectedWaypoint.id === previousWaypoint.id
                ? "waypoint-last-week-card is-active"
                : "waypoint-last-week-card"
            }
            aria-pressed={selectedWaypoint.id === previousWaypoint.id}
            onClick={() => selectWaypoint(previousWaypoint.id)}
            type="button"
          >
            <span>See last week</span>
            <strong>{previousWaypoint.title}</strong>
            <small>{previousWaypoint.scripture}</small>
            <small>{previousWaypoint.date}</small>
          </button>
        ) : null}

        {subscribeState === "success" ? (
          <div className="waypoint-subscribed-card" role="status">
            <strong>Subscribed</strong>
            <small>{subscribeMessage}</small>
            <button
              className="waypoint-unsubscribe-link"
              onClick={handleUnsubscribe}
              type="button"
            >
              Unsubscribe
            </button>
          </div>
        ) : (
          <form className="waypoint-subscribe-card" onSubmit={handleSubscribe}>
            <p className="waypoint-action-label">Subscribe</p>
            <label className="waypoint-email-label" htmlFor="waypoint-email">Email address</label>
            <div>
              <input
                id="waypoint-email"
                name="email"
                autoComplete="email"
                aria-describedby="waypoint-subscribe-message"
                placeholder="Your email"
                onChange={(event) => setSubscribeEmail(event.target.value)}
                required
                type="email"
                value={subscribeEmail}
              />
              <button
                className="button primary"
                disabled={subscribeState === "loading"}
                type="submit"
              >
                {subscribeState === "loading" ? "Saving..." : "Subscribe"}
              </button>
            </div>
            <small
              id="waypoint-subscribe-message"
              role="status"
              className={
                subscribeState === "error"
                  ? "waypoint-subscribe-message error"
                  : "waypoint-subscribe-message"
              }
            >
              {subscribeMessage}
            </small>
          </form>
        )}
      </div>

      {similarWaypoints.length > 0 ? (
        <aside className="waypoint-similar-strip" aria-label="Similar topics">
          <div className="waypoint-similar-heading">
            <p className="section-label">Similar Topics</p>
            <span>{similarWaypoints.length} related</span>
          </div>
          <div>
            {similarWaypoints.map((waypoint) => (
              <button
                key={waypoint.id}
                onClick={() => selectWaypoint(waypoint.id)}
                type="button"
              >
                <span className={categoryClass(waypoint.category)}>
                  {waypoint.category}
                </span>
                <strong>{waypoint.title}</strong>
                <small>{waypoint.scripture}</small>
              </button>
            ))}
          </div>
        </aside>
      ) : null}

      <section className="waypoint-archive-panel" aria-labelledby="waypoint-archive-title">
        <header className={styles.archiveHeading}><h2 id="waypoint-archive-title">Explore the archive</h2><p role="status">{visibleWaypoints.length} {visibleWaypoints.length === 1 ? "Waypoint" : "Waypoints"}</p></header>
        <div className="waypoint-explorer">
          <div className="waypoint-search-row">
            <label>
              <span>Search Waypoints</span>
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search identity, gifts, calling..."
                type="search"
                value={query}
              />
            </label>
            <label>
              <span>Category</span>
              <select
                onChange={(event) => setCategory(event.target.value)}
                value={category}
              >
                <option value="All">All categories</option>
                {categories.map((categoryName) => (
                  <option key={categoryName} value={categoryName}>
                    {categoryName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {(query || category !== "All") && <button type="button" className={styles.clearFilters} onClick={() => { setQuery(""); setCategory("All"); }}>Clear filters</button>}
          <div className="waypoint-results">
            {visibleWaypoints.length > 0 ? (
              visibleWaypoints.map((waypoint) => (
                <button
                  className={
                    waypoint.id === selectedWaypoint.id
                      ? "waypoint-result-card is-selected"
                      : "waypoint-result-card"
                  }
                  aria-pressed={waypoint.id === selectedWaypoint.id}
                  data-waypoint-id={waypoint.id}
                  key={waypoint.id}
                  onClick={() => selectWaypoint(waypoint.id)}
                  type="button"
                >
                  <div>
                    <p className={categoryClass(waypoint.category)}>
                      {waypoint.category}
                    </p>
                    <h3>{waypoint.title}</h3>
                    <p>{waypoint.excerpt}</p>
                  </div>
                  <div className="waypoint-meta-row">
                    <span>{waypoint.scripture}</span>
                    <span>{waypoint.date}</span>
                  </div>
                </button>
              ))
            ) : (
              <p className="waypoint-empty-state">
                No Waypoints match that search yet.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
