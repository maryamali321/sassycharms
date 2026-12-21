import '@/styles/pages/about-nav.css';
import '@/styles/pages/contact.css';
import type { Metadata } from 'next';
import InnerPageNav from '@/components/InnerPageNav';
import ContactForm from '@/components/ContactForm';
import ContactPhone from '@/components/ContactPhone';
import Footer from '@/components/Footer';
import { BUSINESS, businessWhatsApp } from '@/lib/business';
import WhatsAppQR from '@/components/WhatsAppQR';
import officialQR from '@/public/images/WhatsAppQRImg.jpeg';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'A little help, a lot of love. Talk to Sassy Charms about your jewellery, your order or delivery within Lahore.',
};
export const dynamic = 'force-dynamic';

const whatsappUrl = businessWhatsApp('Hi Sassy Charms, I have a question.');

function WhatsAppIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.7 7.5L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="m8 7 1.8 2.8-1 1.1a8.4 8.4 0 0 0 3.4 3.3l1.1-1 2.7 1.7c-.4 2-2.3 2-4.1 1.2a10.4 10.4 0 0 1-5-5C6.1 9.3 6.1 7.5 8 7Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" /></svg>;
}

export default function ContactPage() {
  const configuredQR = process.env.WHATSAPP_QR_PATH;
  const qrPath = configuredQR && /^\/images\/[\w./-]+\.(png|jpg|jpeg|webp)$/i.test(configuredQR) && !configuredQR.includes('..') ? configuredQR : officialQR.src;
  return (
    <div className="ct-page">
      <InnerPageNav />
      <main className="ct-main" aria-labelledby="ct-title">
        <section className="ct-left ct-reveal" aria-labelledby="ct-title">
          <p className="ct-eyebrow">A little help. A lot of love.</p>
          <h1 id="ct-title" className="ct-title">Hey, gorgeous.<br /><em>Let&apos;s talk.</em></h1>
          <p className="ct-intro">Questions, order updates or just a little hello?</p>
          <ContactPhone />
          <div className="ct-channels" aria-label="Find us online">
            {whatsappUrl ? (
              <a className="ct-social" href={whatsappUrl} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /><span>WhatsApp</span><span className="ct-social-arrow" aria-hidden="true">↗</span></a>
            ) : (
              <span className="ct-social ct-social--unavailable" aria-label="WhatsApp chat is currently unavailable. Please use the contact form."><WhatsAppIcon /><span>WhatsApp<small>Use the form for now</small></span></span>
            )}
            <span className="ct-channel-divider" aria-hidden="true" />
            <a className="ct-social" href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.6" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>
              <span>Instagram</span><span className="ct-social-arrow" aria-hidden="true">↗</span>
            </a>
          </div>
          <WhatsAppQR src={qrPath} />
          <p className="ct-delivery"><span aria-hidden="true">―</span><svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 5h11v12H3zM14 9h4l3 4v4h-7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /><circle cx="7" cy="18" r="2" fill="var(--page-blush)" stroke="currentColor" strokeWidth="1.5" /><circle cx="18" cy="18" r="2" fill="var(--page-blush)" stroke="currentColor" strokeWidth="1.5" /></svg>Delivering across Lahore<span aria-hidden="true">―</span></p>
        </section>
        <section id="contact-form" className="ct-right ct-reveal" aria-label="Send us a message">
          <ContactForm />
        </section>
      </main>
      <Footer />
    </div>
  );
}
