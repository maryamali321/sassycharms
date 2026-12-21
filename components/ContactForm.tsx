'use client';

import { useState, type FormEvent } from 'react';

const ENQUIRY_TYPES = [
  'General enquiry',
  'My order',
  'Product or sizing',
  'Delivery',
  'Returns or exchanges',
  'Something else',
] as const;

type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export default function ContactForm() {
  const [enquiryType, setEnquiryType] = useState<EnquiryType>('General enquiry');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'loading' || status === 'success') return;

    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok) {
        setStatus('success');
      } else {
        setStatus('error');
        setErrorMsg(json.message ?? 'Something went wrong. Please try again.');
      }
    } catch {
      setStatus('error');
      setErrorMsg('Network error. Please check your connection and try again.');
    }
  }

  if (status === 'success') {
    return (
      <div className="cf-success" role="status" aria-live="polite">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.4" />
          <path d="M8 12l3 3 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <h3>Message received.</h3>
        <p>Thanks for reaching out. We&apos;ve received your message and will be in touch soon.</p>
      </div>
    );
  }

  return (
    <form className="cf" onSubmit={handleSubmit}>
      <p className="cf-eyebrow">DROP US A NOTE</p>
      <h2 className="cf-heading">What&apos;s on your mind?</h2>
      <p className="cf-sub">Tell us how we can help.</p>

      {/* Honeypot — hidden from real users */}
      <input type="text" name="honeypot" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="cf-field">
        <label className="cf-label" htmlFor="cf-name">Your name</label>
        <input id="cf-name" name="name" type="text" autoComplete="name" placeholder="Your name" required minLength={2} maxLength={100} className="cf-input" />
      </div>

      <div className="cf-field">
        <label className="cf-label" htmlFor="cf-email">Email address</label>
        <input id="cf-email" name="email" type="email" autoComplete="email" placeholder="Your email" required maxLength={254} className="cf-input" />
      </div>

      <fieldset className="cf-field cf-topic">
        <legend className="cf-label">I need help with</legend>
        <div className="cf-radios">
          {ENQUIRY_TYPES.map((type) => (
            <label key={type} className={`cf-radio${enquiryType === type ? ' selected' : ''}`}>
              <input
                type="radio"
                name="enquiryType"
                value={type}
                checked={enquiryType === type}
                onChange={() => setEnquiryType(type)}
              />
              {type}
            </label>
          ))}
        </div>
      </fieldset>

      {enquiryType === 'My order' && (
        <div className="cf-field">
          <label className="cf-label" htmlFor="cf-order">Order number</label>
          <input id="cf-order" name="orderNumber" type="text" placeholder="e.g. SC-1234" required className="cf-input" />
        </div>
      )}

      <div className="cf-field">
        <label className="cf-label" htmlFor="cf-message">Your message</label>
        <textarea
          id="cf-message"
          name="message"
          rows={5}
          maxLength={5000}
          placeholder="Hey Sassy Charms..."
          required
          className="cf-input cf-textarea"
        />
      </div>

      {status === 'error' && <p className="cf-error" role="alert">{errorMsg}</p>}

      <button type="submit" className="cf-submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending…' : 'Send Message'}
        {status !== 'loading' && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </button>
    </form>
  );
}
