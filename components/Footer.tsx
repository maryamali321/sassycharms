import Link from 'next/link';
import BrandLogo from './BrandLogo';
import { BUSINESS } from '@/lib/business';

const whatsappUrl = BUSINESS.whatsappUrl;

export default function Footer({ simple = false }: { simple?: boolean }) {
  if (simple) {
    return (
      <footer className="footer footer--simple">
        <p className="footer-simple-copy">© 2026 · <strong>Sassy Charms</strong></p>
      </footer>
    );
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        {/* Ambient rose-gold glow */}
        <div className="footer-glow" aria-hidden="true" />

        {/* Logo + headline + tagline + socials */}
        <div className="footer-stage">
          <div className="footer-logo-mark">
            <BrandLogo href="/" compact />
          </div>

          <h2 className="footer-headline">
            <span className="footer-headline-bold">Stay sassy.</span>
            <em className="footer-headline-italic">Keep sparkling.</em>
          </h2>

          <p className="footer-tagline">Your jewellery. Your mood. Your rules.</p>

          <div className="footer-socials">
            <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><i className="fab fa-instagram" /></a>
            <a href={BUSINESS.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><i className="fab fa-facebook-f" /></a>
            <a href={BUSINESS.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok"><i className="fab fa-tiktok" /></a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <i className="fab fa-whatsapp" />
            </a>
          </div>
        </div>

        {/* 3-column nav */}
        <div className="footer-cols">
          <div className="footer-col">
            <h5>Explore</h5>
            <ul>
              <li><Link href="/shop">All collections</Link></li>
              <li><Link href="/shop">Shop all</Link></li>
              <li><Link href="/about">About us</Link></li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Here to help</h5>
            <ul>
              <li><Link href="/track">Track order</Link></li>
              <li><Link href="/contact">Contact us</Link></li>
              <li><Link href="/faqs">FAQs</Link></li>
              <li><Link href="/privacy-policy">Privacy Policy</Link></li>
              <li><Link href="/terms">Terms &amp; Conditions</Link></li>
              <li>
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              </li>
            </ul>
          </div>
          <div className="footer-col">
            <h5>Say hello</h5>
            <p><a href={BUSINESS.emailUrl}>{BUSINESS.email}</a></p>
            <p>{BUSINESS.location}</p>
          </div>
        </div>

        <div className="footer-mobile-links">
          <details><summary>Explore</summary><div><Link href="/shop">Shop all</Link><Link href="/about">Our story</Link><Link href="/shop?category=gifting-studio">Gifting Studio</Link></div></details>
          <details><summary>Here to help</summary><div><Link href="/track">Track your order</Link><Link href="/contact">Contact us</Link><Link href="/faqs">FAQs</Link><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><a href={whatsappUrl} target="_blank" rel="noopener noreferrer">WhatsApp</a></div></details>
          <details><summary>Say hello</summary><div><a href={BUSINESS.emailUrl}>{BUSINESS.email}</a><span>{BUSINESS.location}</span></div></details>
        </div>

        {/* Copyright */}
        <div className="footer-bottom">
          <p>© 2026 · <strong>Sassy Charms</strong></p>
        </div>
      </div>
    </footer>
  );
}
