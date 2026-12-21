'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import InnerPageNav from '@/components/InnerPageNav';
import Newsletter from '@/components/Newsletter';
import Footer from '@/components/Footer';
import BoutiqueDrawer from '@/components/BoutiqueDrawer';
import { ABOUT_COLLECTIONS } from '@/lib/about-collections';

const collections = ABOUT_COLLECTIONS;

function CharmWall() {
  const wall = useRef<HTMLElement>(null);
  const nextDrawer = useRef(0);
  const [active, setActive] = useState<number | null>(null);
  const [tour, setTour] = useState(true);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setReducedMotion(media.matches);
    const visibility = () => setForeground(document.visibilityState === 'visible');
    motion();
    visibility();
    media.addEventListener('change', motion);
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '-100px 0px', threshold: 0 });
    if (wall.current) observer.observe(wall.current);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', motion);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);

  useEffect(() => {
    if (!tour || !visible || !foreground || reducedMotion) return;
    const timer = window.setTimeout(() => {
      if (active === null) {
        setActive(nextDrawer.current);
      } else {
        nextDrawer.current = (active + 1) % collections.length;
        setActive(null);
      }
    }, active === null ? 800 : 3400);
    return () => window.clearTimeout(timer);
  }, [active, tour, visible, foreground, reducedMotion]);

  const toggle = useCallback((index: number) => {
    setTour(false);
    setActive(current => current === index ? null : index);
  }, []);

  return (
    <section id="charm-wall" className="bt-charm-wall" ref={wall} aria-labelledby="charm-wall-heading">
      <div className="bt-wall-environment" aria-hidden="true"><Image src="/images/about/boutique.webp" alt="" fill sizes="100vw" /></div>
      <div className="bt-wall-header">
        <p className="bt-eyebrow">Sassy Charms · The collection</p>
        <h2 id="charm-wall-heading">The Charm Wall.</h2>
        <p>Eight little worlds. Open a drawer. Find your thing.</p>
      </div>
      <div className="bt-cabinet">
        <Image src="/images/about/cabinet-shell.webp" alt="" fill sizes="(max-width: 700px) 96vw, 900px" className="bt-cabinet-shell" unoptimized />
        <div className="bt-cabinet-grid" onFocusCapture={() => setTour(false)}>
          {collections.map((collection, index) => <BoutiqueDrawer key={collection.id} collection={collection} index={index} open={active === index} onToggle={() => toggle(index)} />)}
        </div>
      </div>
      <div className="bt-wall-controls">
        <button className="bt-tour-toggle" onClick={() => setTour(value => !value)} aria-pressed={tour && !reducedMotion} disabled={reducedMotion}>{reducedMotion ? 'Tap a drawer to explore' : tour ? 'Ⅱ Pause the tour' : '▷ Play the tour'}</button>
        <span className="bt-wall-status" aria-live="polite">{active === null ? 'Your next favourite is inside.' : ABOUT_COLLECTIONS[active].line}</span>
      </div>
    </section>
  );
}

function BoutiqueEntrance() {
  const entrance = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) return;
    const enter = () => setOpen(true);
    const onScroll = () => { if (window.scrollY > 8) enter(); };
    const section = entrance.current;
    section?.addEventListener('wheel', enter, { passive: true, once: true });
    section?.addEventListener('touchstart', enter, { passive: true, once: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      section?.removeEventListener('wheel', enter);
      section?.removeEventListener('touchstart', enter);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  return (
    <section className={`bt-entrance${open ? ' is-open' : ''}`} ref={entrance} onPointerDown={event => { if (!(event.target as HTMLElement).closest('button, a')) setOpen(true); }} aria-label="The Sassy Room boutique entrance">
      <Image src="/images/about/entrance.webp" alt="A warmly illuminated blush boutique through a burgundy archway" fill sizes="100vw" preload className="bt-environment" />
      <div className="bt-portal" aria-hidden="true">
        <div className="bt-door bt-door--left" />
        <div className="bt-door bt-door--right" />
      </div>
      <p className="bt-entrance-title">THE SASSY ROOM</p>
      <div className="bt-welcome">
        <h1>Step into our world.</h1>
        {open ? <a href="#our-story" className="bt-enter">Meet Sassy Charms <span aria-hidden="true">↓</span></a> : <button className="bt-enter" onClick={() => setOpen(true)}>Scroll or tap to enter <span aria-hidden="true">↓</span></button>}
      </div>
      <span className="bt-room-index" aria-hidden="true">01 / A LITTLE WORLD OF OUR OWN</span>
    </section>
  );
}

function Packaging() {
  const stage = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setOpen(true);
        observer.disconnect();
      }
    }, { threshold: .5 });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="bt-packaging" aria-labelledby="packaging-heading">
      <div className={`bt-gift${open ? ' is-open' : ''}`} ref={stage}>
        <Image src="/images/about/packaging.webp" alt="Sassy Charms jewellery packaging with blush velvet lining and a silk ribbon" fill sizes="(max-width: 700px) 100vw, 57vw" className="bt-gift-photo" />
        <div className="bt-gift-jewel"><Image src="/images/about/products/bracelets.webp" alt="Crystal bracelet nestled in the velvet-lined gift box" fill sizes="180px" unoptimized /></div>
        <div className="bt-gift-jewel bt-gift-jewel--rings"><Image src="/images/about/products/couple-rings.webp" alt="Two gold bands in the gift box" fill sizes="140px" unoptimized /></div>
        <Image src="/images/about/packaging-closed.webp" alt="" fill sizes="(max-width: 700px) 100vw, 57vw" className="bt-gift-closed" aria-hidden="true" />
        <button className="bt-pill bt-gift-toggle" onClick={() => setOpen(value => !value)} aria-expanded={open}>{open ? 'Wrap it again' : 'Unwrap a little joy'} <span aria-hidden="true">{open ? '↻' : '↗'}</span></button>
      </div>
      <div className="bt-packaging-copy">
        <p className="bt-eyebrow">From Lahore, with love</p>
        <h2>Good things.<br /><em>Little packages.</em></h2>
        <p>A velvet-lined home for your new favourites. Hand-packed with love, delivered within Lahore.</p>
        <Link href="/shop" className="bt-pill">SHOP NOW <span className="bt-arrow" aria-hidden="true">↗</span></Link>
      </div>
    </section>
  );
}

export default function AboutBoutique() {
  return (
    <div className="bt-page">
      <InnerPageNav />
      <main>
        <BoutiqueEntrance />
        <section className="bt-story" id="our-story" aria-labelledby="our-story-heading">
          <div className="bt-story-visual"><Image src="/images/about/vanity.webp" alt="Glossy burgundy vanity with an illuminated mirror, jewellery displays and warm boutique lighting" fill sizes="100vw" /></div>
          <div className="bt-story-copy">
            <p className="bt-eyebrow">Meet Sassy Charms</p>
            <h2 id="our-story-heading">Meet<br /><em>Sassy Charms.</em></h2>
            <p>Started in Lahore. Made for every girl who believes jewellery is a feeling, not just an accessory.</p>
            <p className="bt-story-signature">Every charm tells your story.</p>
            <a href="#charm-wall" className="bt-pill">FIND YOUR VIBE <span aria-hidden="true">↓</span></a>
          </div>
          <span className="bt-story-detail" aria-hidden="true">02 / JEWELLERY FOR EVERY VERSION OF YOU</span>
        </section>
        <CharmWall />
        <section className="bt-statement" aria-label="Our promise">
          <Image src="/images/about/vanity.webp" alt="" fill sizes="100vw" />
          <p className="bt-eyebrow">The Sassy state of mind</p>
          <blockquote>Your style. Your rules.<br />Your kind of sparkle.</blockquote>
          <p>Little things. Big energy. Always you.</p>
        </section>
        <Packaging />
      </main>
      <Newsletter heading="A little sparkle in your inbox." />
      <Footer />
    </div>
  );
}
