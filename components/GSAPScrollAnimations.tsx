'use client';

import { useEffect } from 'react';

export default function GSAPScrollAnimations() {
  useEffect(() => {
    let ctx: { revert?: () => void } = {};

    async function init() {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        function animate(targets: string, trigger: string, vars: gsap.TweenVars) {
          const els = gsap.utils.toArray<Element>(targets);
          if (!els.length) return;
          const triggerEl = document.querySelector(trigger);
          if (!triggerEl) return;
          gsap.from(els, { scrollTrigger: { trigger: triggerEl, start: 'top 85%' }, ...vars });
        }

        animate('.marquee-strip', '.marquee-strip', { y: 30, opacity: 0, duration: 0.8, ease: 'power2.out' });

        animate('.cat-card', '.categories-grid', {
          y: 50, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out',
        });

        animate('.brand-story blockquote', '.brand-story', {
          y: 40, opacity: 0, duration: 1, ease: 'power3.out',
        });

        animate('.stat-item', '.stats-strip', {
          y: 30, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)',
        });

        animate('.featured-products .product-card', '.featured-products', {
          y: 60, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power2.out',
        });

        animate('.why-card', '.why-grid', {
          y: 40, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power2.out',
        });

        animate('.testi-card', '.testimonials-grid', {
          scale: 0.95, opacity: 0, duration: 0.7, stagger: 0.12, ease: 'power2.out',
        });

        animate('.final-cta', '.final-cta-wrap', {
          y: 30, opacity: 0, duration: 0.9, ease: 'power2.out',
        });
      });
    }

    init();

    return () => {
      if (ctx.revert) ctx.revert();
    };
  }, []);

  return null;
}
