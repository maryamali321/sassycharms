'use client';

import { useState, type FormEvent } from 'react';
import type { InfoSection } from '@/lib/product-info-config';

export default function ProductInfoForm({ initial, storageAvailable }: { initial: InfoSection[]; storageAvailable: boolean }) {
  const [sections, setSections] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function change(index: number, patch: Partial<InfoSection>) {
    setSections(current => current.map((section, i) => i === index ? { ...section, ...patch } : section));
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(''); setMessage('');
    try {
      const response = await fetch('/api/admin/product-info', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sections }) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'Could not save details.');
      setSections(body.sections);
      setMessage(body.message);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save details.');
    } finally { setSaving(false); }
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">PRODUCT PAGE</p>
          <h1>Product Info</h1>
          <p className="admin-lead">These three drop-downs appear under every product. Leave a section empty to hide it.</p>
        </div>
      </header>
      {!storageAvailable && <p className="admin-warning">The database is unavailable. Default text is shown and cannot be saved right now.</p>}
      <form onSubmit={save}>
        {sections.map((section, index) => (
          <section className="admin-card" key={index}>
            <h2>Section {index + 1}</h2>
            <div className="admin-form-group">
              <label htmlFor={`info-title-${index}`}>Heading</label>
              <input id={`info-title-${index}`} value={section.title} maxLength={80} onChange={event => change(index, { title: event.target.value })} />
            </div>
            <div className="admin-form-group">
              <label htmlFor={`info-body-${index}`}>Details</label>
              <textarea id={`info-body-${index}`} value={section.body} maxLength={2000} rows={5} onChange={event => change(index, { body: event.target.value })} />
            </div>
          </section>
        ))}
        {error && <p className="admin-error" role="alert">{error}</p>}
        {message && <p className="admin-warning" role="status">{message}</p>}
        <button className="admin-btn-primary" type="submit" disabled={saving || !storageAvailable}>{saving ? 'Saving…' : 'Save details'}</button>
      </form>
    </div>
  );
}
