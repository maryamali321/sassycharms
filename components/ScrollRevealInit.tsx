'use client';

import { useEffect } from 'react';

/**
 * Ports the original fade-and-rise reveal animation: observes cards as they
 * enter the viewport and fades them in. Runs once per page mount.
 */
export default function ScrollRevealInit() {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(
      '.cat-card, .product-card, .why-card, .testi-card'
    );
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            entry.target.classList.remove('reveal-hidden');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    targets.forEach((el) => {
      el.classList.add('reveal-hidden');
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      targets.forEach((el) => el.classList.remove('reveal-hidden', 'visible'));
    };
  }, []);

  return null;
}
