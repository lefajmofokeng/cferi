"use client";

import React, { useEffect, useRef } from "react";

export interface SpotlightStoryItem {
  id: string | number;
  title: string;
  category?: string;
  dateLabel?: string;
  datetime?: string;
  readTime?: string;
  excerpt?: string | null;
  href: string;
  image: string;
  imageAlt: string;
}

interface EditorialSpotlightProps {
  mutedTitle?: string;
  boldTitle?: string;
  featureStory: SpotlightStoryItem;
  feedStories: SpotlightStoryItem[];
  stageTopOffset?: number;
}

export default function EditorialSpotlight({
  mutedTitle = "Latest news from",
  boldTitle = "our community and team",
  featureStory,
  feedStories,
  stageTopOffset = 32,
}: EditorialSpotlightProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const travelDistanceRef = useRef<number>(0);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const sticky = stickyRef.current;
    const track = trackRef.current;
    if (!stage || !sticky || !track) return;

    const isDesktop = () => window.innerWidth > 900;

    const updateFromScroll = () => {
      if (!isDesktop()) return;
      const rect = stage.getBoundingClientRect();
      const scrolledIntoStage = Math.min(
        travelDistanceRef.current,
        Math.max(0, -rect.top)
      );
      const currentY = -scrolledIntoStage;
      track.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
    };

    const updateStageDimensions = () => {
      if (!isDesktop()) {
        stage.style.height = "";
        travelDistanceRef.current = 0;
        track.style.transform = "none";
        return;
      }

      const cards = Array.from(
        track.querySelectorAll<HTMLElement>(".cronos-ed-mini-card")
      );
      const lastCard = cards[cards.length - 1];
      const lastCardTopInTrack = lastCard ? lastCard.offsetTop : 0;

      travelDistanceRef.current = Math.max(0, lastCardTopInTrack);
      stage.style.height = `${window.innerHeight + travelDistanceRef.current}px`;
      updateFromScroll();
    };

    const onScroll = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(() => {
        updateFromScroll();
        rafIdRef.current = null;
      });
    };

    const onResize = () => {
      updateStageDimensions();
    };

    const imgs = Array.from(stage.querySelectorAll<HTMLImageElement>("img"));
    imgs.forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", updateStageDimensions, { once: true });
      }
    });

    updateStageDimensions();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [featureStory, feedStories]);

  return (
    <div
      className="cronos-ed-root"
      style={
        {
          "--cronos-stage-offset": `${stageTopOffset}px`,
        } as React.CSSProperties
      }
    >
      <style>{`
        .cronos-ed-root,
        .cronos-ed-root * {
          box-sizing: border-box;
        }

        .cronos-ed-root {
          width: 100%;
          background-color: #f4f4f4;
          color: #0f1115;
          -webkit-font-smoothing: antialiased;
        }

        .cronos-ed-header {
          width: 100%;
          max-width: 1200px;
          margin: 0 auto;
          padding: 130px 0 0 0;
          text-align: left;
        }

        .cronos-ed-heading {
          margin: 0;
          font-size: clamp(1.85rem, 3.1vw, 2.5rem);
          line-height: 1.14;
          letter-spacing: -0.03em;
          font-weight: 500;
          text-align: left; margin-bottom: 2rem;
        }

        .cronos-ed-heading-muted {
          display: block;
          color: #7c828d;
          font-weight: 500;
        }

        .cronos-ed-heading-strong {
          display: block;
          color: #090b10;
          font-weight: 500;
        }

        .cronos-ed-stage {
          position: relative;
          width: 100%;
          min-height: 100vh;
        }

        .cronos-ed-sticky {
          position: sticky;
          top: 3rem;
          height: 100vh;
          padding: 0 24px;
          overflow: hidden;
        }

        .cronos-ed-container {
          width: 100%;
          height: 100%;
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Both columns start at the exact same vertical line */
        .cronos-ed-layout {
          display: grid;
          grid-template-columns: minmax(0, 2.2fr) minmax(240px, 1fr);
          gap: 28px;
          height: 100%;
          padding-top: var(--cronos-stage-offset, 32px);
          align-items: start; 
        }

        .cronos-ed-feature {
          min-width: 0;
        }

        .cronos-ed-feature-link {
          display: block;
          text-decoration: none;
          color: inherit;
        }

        .cronos-ed-feature-media {
          width: 100%;
          aspect-ratio: 16 / 9.2;
          border-radius: 8px;
          overflow: hidden;
          background-color: #090d16; 
        }

        .cronos-ed-feature-img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .cronos-ed-feature-link:hover .cronos-ed-feature-img {
          transform: scale(1.02);
        }

        .cronos-ed-feature-body {
          padding-top: 16px;
        }

        .cronos-ed-feature-title {
          margin: 0 0 10px 0;
          font-size: clamp(1.45rem, 2.35vw, 1.95rem);
          font-weight: 500;
          line-height: 1.18;
          letter-spacing: -0.025em;
          color: #0b0d12;
        }

        .cronos-ed-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 10px;
          font-size: 0.78rem;
          line-height: 1.3;
          color: #6b7280;
        }

        .cronos-ed-meta--compact {
          gap: 8px;
          font-size: 0.75rem;
        }

        .cronos-ed-category {
          color: #111827;
          font-weight: 500;
        }

        .cronos-ed-date,
        .cronos-ed-readtime {
          color: #6b7280;
        }

        .cronos-ed-viewport {
          min-width: 0;
          height: calc(100vh - var(--cronos-stage-offset, 32px));
          overflow: hidden;
          position: relative;
        }

        .cronos-ed-feed-track {
          display: flex;
          flex-direction: column;
          gap: 24px;
          transform: translate3d(0, 0, 0);
          will-change: transform;
        }

        .cronos-ed-mini-card {
          margin: 0;
          flex-shrink: 0;
        }

        .cronos-ed-mini-link {
          display: block;
          text-decoration: none;
          color: inherit;
        }

        .cronos-ed-mini-media {
          width: 100%;
          aspect-ratio: 16 / 10.5;
          border-radius: 8px;
          overflow: hidden;
          background-color: #f1f5f9;
        }

        .cronos-ed-mini-img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .cronos-ed-mini-link:hover .cronos-ed-mini-img {
          transform: scale(1.03);
        }

        .cronos-ed-mini-title {
          margin: 10px 0 6px 0;
          font-size: 0.92rem;
          font-weight: 500;
          line-height: 1.32;
          letter-spacing: -0.015em;
          color: #111827;
        }

        @media (max-width: 900px) {
          .cronos-ed-header {
            padding: 32px 24px 12px 24px;
          }

          .cronos-ed-stage {
            min-height: 0;
            height: auto !important;
          }

          .cronos-ed-sticky {
            position: static;
            height: auto;
            padding: 16px 24px 40px 24px;
            overflow: visible;
          }

          .cronos-ed-container,
          .cronos-ed-layout,
          .cronos-ed-viewport {
            height: auto;
            overflow: visible;
          }

          .cronos-ed-layout {
            grid-template-columns: 1fr;
            gap: 28px;
            padding-top: 0;
            align-items: start;
          }

          .cronos-ed-feed-track {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 14px;
            transform: none !important;
          }
        }

        @media (max-width: 540px) {
          .cronos-ed-feed-track {
            grid-template-columns: 1fr;
            gap: 22px;
          }

          .cronos-ed-feature-title {
            font-size: 1.45rem;
          }
        }
      `}</style>

      <header className="cronos-ed-header">
        <h2 className="cronos-ed-heading">
          <span className="cronos-ed-heading-muted">{mutedTitle}</span>
          <span className="cronos-ed-heading-strong">{boldTitle}</span>
        </h2>
      </header>

      <div ref={stageRef} className="cronos-ed-stage">
        <div ref={stickyRef} className="cronos-ed-sticky">
          <div className="cronos-ed-container">
            <div className="cronos-ed-layout">
              <article className="cronos-ed-feature">
                <a className="cronos-ed-feature-link" href={featureStory.href}>
                  <div className="cronos-ed-feature-media">
                    <img
                      className="cronos-ed-feature-img"
                      src={featureStory.image}
                      alt={featureStory.imageAlt}
                    />
                  </div>
                  <div className="cronos-ed-feature-body">
                    <h3 className="cronos-ed-feature-title">
                      {featureStory.title}
                    </h3>
                    <div className="cronos-ed-meta">
                      {featureStory.category && (
                        <span className="cronos-ed-category">
                          {featureStory.category}
                        </span>
                      )}
                      {featureStory.dateLabel && (
                        <time
                          className="cronos-ed-date"
                          dateTime={featureStory.datetime}
                        >
                          {featureStory.dateLabel}
                        </time>
                      )}
                      {featureStory.readTime && (
                        <span className="cronos-ed-readtime">
                          {featureStory.readTime}
                        </span>
                      )}
                    </div>
                  </div>
                </a>
              </article>

              <div
                className="cronos-ed-viewport"
                aria-label="Latest news stories"
              >
                <div
                  ref={trackRef}
                  className="cronos-ed-feed-track"
                >
                  {feedStories.map((item) => (
                    <article key={item.id} className="cronos-ed-mini-card">
                      <a className="cronos-ed-mini-link" href={item.href}>
                        <div className="cronos-ed-mini-media">
                          <img
                            className="cronos-ed-mini-img"
                            src={item.image}
                            alt={item.imageAlt}
                            loading="lazy"
                          />
                        </div>
                        <h3 className="cronos-ed-mini-title">{item.title}</h3>
                        <div className="cronos-ed-meta cronos-ed-meta--compact">
                          {item.category && (
                            <span className="cronos-ed-category">
                              {item.category}
                            </span>
                          )}
                          {item.dateLabel && (
                            <time
                              className="cronos-ed-date"
                              dateTime={item.datetime}
                            >
                              {item.dateLabel}
                            </time>
                          )}
                        </div>
                      </a>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}