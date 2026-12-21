'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import Link from 'next/link';

export type HeroCategory =
  | 'rings'
  | 'couple-rings'
  | 'locket-sets'
  | 'hand-cuffs'
  | 'bracelets'
  | 'nails'
  | 'pendants'
  | 'waist-chains'
  | 'all';

interface HeroAsset {
  mp4: string;
  poster: string;
  label: string;       /* short uppercase label shown inside hero */
  heading: string;
  headingEm: string;
  sub: string;
  /* object-position for the video — tune per clip so jewellery stays centred */
  position: string;
}

const HERO_ASSETS: Record<HeroCategory, HeroAsset> = {
  'rings': {
    mp4: '/videos/collections/rings.mp4',
    poster: '/videos/collections/rings-poster.jpg',
    label: 'Rings',
    heading: 'Put a ring',
    headingEm: 'on it.',
    sub: 'Craftsmanship you can feel on every finger.',
    position: 'center 35%',
  },
  'couple-rings': {
    mp4: '/videos/collections/couple-rings.mp4',
    poster: '/videos/collections/couple-rings-poster.jpg',
    label: 'Couple Rings',
    heading: 'Two rings.',
    headingEm: 'One vibe.',
    sub: 'Coordinated pieces. Matching energy.',
    position: 'center 40%',
  },
  'locket-sets': {
    mp4: '/videos/collections/locket-sets.mp4',
    poster: '/videos/collections/locket-sets-poster.jpg',
    label: 'Locket & Earring Sets',
    heading: 'The whole',
    headingEm: 'look.',
    sub: 'Locket, earrings — sorted in one.',
    position: 'center 30%',
  },
  'hand-cuffs': {
    mp4: '/videos/collections/hand-cuffs.mp4',
    poster: '/videos/collections/hand-cuffs-poster.jpg',
    label: 'Hand Cuffs',
    heading: 'Make some',
    headingEm: 'noise.',
    sub: 'Statement jewellery. Loud intentions.',
    position: 'center 45%',
  },
  'bracelets': {
    mp4: '/videos/collections/bracelets.mp4',
    poster: '/videos/collections/bracelets-poster.jpg',
    label: 'Bracelets',
    heading: 'Stack your',
    headingEm: 'vibe.',
    sub: 'Layer it. Own it. Wear all of them.',
    position: 'center 40%',
  },
  'nails': {
    mp4: '/videos/collections/nails.mp4',
    poster: '/videos/collections/nails-poster.jpg',
    label: 'Nails',
    heading: 'Nailed',
    headingEm: 'it.',
    sub: 'Details at your fingertips.',
    position: 'center 38%',
  },
  'pendants': {
    mp4: '/videos/collections/pendants.mp4',
    poster: '/videos/collections/pendants-poster.jpg',
    label: 'Pendants',
    heading: 'Close to',
    headingEm: 'heart.',
    sub: 'Carry what matters. Wear your story.',
    position: 'center 42%',
  },
  'waist-chains': {
    mp4: '/videos/collections/waist-chains.mp4',
    poster: '/videos/collections/waist-chains-poster.jpg',
    label: 'Waist Chains',
    heading: 'A little',
    headingEm: 'extra.',
    sub: 'Confidence at every angle.',
    position: 'center 50%',
  },
  'all': {
    mp4: '/videos/collections/rings.mp4',
    poster: '/videos/collections/rings-poster.jpg',
    label: 'All Collections',
    heading: 'Your story,',
    headingEm: 'your jewels.',
    sub: 'Every piece. One destination.',
    position: 'center 35%',
  },
};

interface Props {
  category: HeroCategory;
  categoryIndex: number;   /* 0-based among the 8 collections (not counting "all") */
  totalCollections: number;
  onPrev: () => void;
  onNext: () => void;
}

export default function CollectionHero({
  category, categoryIndex, totalCollections, onPrev, onNext,
}: Props) {
  const data = HERO_ASSETS[category] ?? HERO_ASSETS['all'];
  const videoRef = useRef<HTMLVideoElement>(null);

  /* ── Curtain transition state ── */
  const [curtain, setCurtain] = useState(false);
  const [displayCategory, setDisplayCategory] = useState(category);
  const displayData = HERO_ASSETS[displayCategory] ?? HERO_ASSETS['all'];

  useEffect(() => {
    if (category === displayCategory) return;
    // Phase 1: curtain sweeps in
    setCurtain(true);
    const t1 = setTimeout(() => {
      setDisplayCategory(category);
      // Phase 2: curtain sweeps out after video has loaded
      const t2 = setTimeout(() => setCurtain(false), 80);
      return () => clearTimeout(t2);
    }, 320);
    return () => clearTimeout(t1);
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.load();
    v.play().catch(() => {});
  }, [displayCategory]);

  /* display number: 1-based, skip "all" (index 0 in CATEGORIES) */
  const numDisplay = categoryIndex > 0
    ? String(categoryIndex).padStart(2, '0')
    : '—';
  const totalDisplay = String(totalCollections).padStart(2, '0');

  return (
    <div className="ch" data-category={displayCategory}>

      {/* ── Looping video ── */}
      <video
        ref={videoRef}
        className="ch-video"
        src={displayData.mp4}
        poster={displayData.poster}
        style={{ objectPosition: displayData.position }}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
      />

      {/* ── Bottom veil for text legibility ── */}
      <div className="ch-veil" aria-hidden="true" />

      {/* ── Curtain transition overlay ── */}
      <div className={`ch-curtain${curtain ? ' ch-curtain--in' : ''}`} aria-hidden="true" />

      {/* ── Prev / Next controls ── */}
      <button className="ch-nav ch-nav--prev" onClick={onPrev} type="button" aria-label="Previous collection">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      <button className="ch-nav ch-nav--next" onClick={onNext} type="button" aria-label="Next collection">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* ── Back to home — top-left corner ── */}
      <Link href="/" className="ch-back" aria-label="Back to home">
        ← Home
      </Link>

      {/* ── Collection counter — top-right corner ── */}
      <div className="ch-counter" aria-label={`Collection ${numDisplay} of ${totalDisplay}`}>
        <span className="ch-counter-num">{numDisplay}</span>
        <span className="ch-counter-sep">/</span>
        <span className="ch-counter-total">{totalDisplay}</span>
      </div>

      {/* ── Editorial typography — lower-left ── */}
      <div className="ch-text" key={displayCategory}>
        <p className="ch-label">{displayData.label}</p>
        <h1 className="ch-heading">
          {displayData.heading}<br />
          <em>{displayData.headingEm}</em>
        </h1>
        <p className="ch-sub">{displayData.sub}</p>
      </div>

    </div>
  );
}
