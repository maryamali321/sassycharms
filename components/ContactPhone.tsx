import Image from 'next/image';

/** Photographic layers; receiver movement and ringing accents use CSS only. */
export default function ContactPhone() {
  return (
    <a className="ct-phone" href="#contact-form" aria-label="Let's talk — write us a message">
      <div className="ct-phone-halo" aria-hidden="true" />
      <div className="ct-phone-base"><Image src="/images/contact/telephone-base.webp" alt="" fill sizes="(max-width: 700px) 95vw, 570px" preload unoptimized /></div>
      <div className="ct-phone-receiver"><Image src="/images/contact/telephone-receiver.webp" alt="" fill sizes="(max-width: 700px) 60vw, 340px" preload unoptimized /></div>
      <div className="ct-phone-jewel ct-phone-jewel--rings" aria-hidden="true"><Image src="/images/about/products/couple-rings.webp" alt="" fill sizes="100px" unoptimized /></div>
      <div className="ct-phone-jewel ct-phone-jewel--bracelet" aria-hidden="true"><Image src="/images/about/products/bracelets.webp" alt="" fill sizes="150px" unoptimized /></div>
      <div className="ct-phone-jewel ct-phone-jewel--stack" aria-hidden="true"><Image src="/images/about/products/rings.webp" alt="" fill sizes="130px" unoptimized /></div>
      <svg className="ct-ringing ct-ringing--left" width="44" height="52" viewBox="0 0 44 52" fill="none" aria-hidden="true"><path d="M27 17c-5 4-5 14 0 18M19 10C9 18 9 34 19 42M10 4C-3 16-3 37 10 48" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <svg className="ct-ringing ct-ringing--right" width="44" height="52" viewBox="0 0 44 52" fill="none" aria-hidden="true"><path d="M17 17c5 4 5 14 0 18M25 10c10 8 10 24 0 32M34 4c13 12 13 33 0 44" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      <span className="ct-phone-caption">Good conversations start with a little ring.</span>
    </a>
  );
}
