'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import PageContent from '@/components/PageContent';
import type { FaqItem, PageSlug, SitePage } from '@/lib/pages-config';

const TOOLS = [
  { label: 'Heading', before: '## ', after: '', sample: 'Heading', line: true },
  { label: 'Subheading', before: '### ', after: '', sample: 'Subheading', line: true },
  { label: 'Bold', before: '**', after: '**', sample: 'bold text', line: false },
  { label: 'Italic', before: '*', after: '*', sample: 'italic text', line: false },
  { label: 'List', before: '- ', after: '', sample: 'List item', line: true },
  { label: 'Link', before: '[', after: '](/contact)', sample: 'link text', line: false },
];

export default function PageEditor({ slug, initial, storageAvailable }: { slug: PageSlug; initial: SitePage; storageAvailable: boolean }) {
  const [page, setPage] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const area = useRef<HTMLTextAreaElement>(null);

  const set = (patch: Partial<SitePage>) => { setPage(current => ({ ...current, ...patch })); setMessage(''); };
  const setItem = (index: number, patch: Partial<FaqItem>) => set({ items: page.items.map((item, i) => i === index ? { ...item, ...patch } : item) });

  function move(index: number, by: number) {
    const items = [...page.items];
    [items[index], items[index + by]] = [items[index + by], items[index]];
    set({ items });
  }

  /* Wraps the selected words, or inserts a sample to type over. */
  function format(tool: (typeof TOOLS)[number]) {
    const box = area.current;
    if (!box) return;
    const { selectionStart: start, selectionEnd: end, value } = box;
    const selected = value.slice(start, end) || tool.sample;
    const newline = tool.line && start > 0 && value[start - 1] !== '\n' ? '\n' : '';
    set({ body: value.slice(0, start) + newline + tool.before + selected + tool.after + value.slice(end) });
    const from = start + newline.length + tool.before.length;
    requestAnimationFrame(() => { box.focus(); box.setSelectionRange(from, from + selected.length); });
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setSaving(true); setError(''); setMessage('');
    try {
      const response = await fetch(`/api/admin/pages/${slug}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(page) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || 'Could not save the page.');
      setPage(body.page);
      setMessage(body.message);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save the page.');
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={save}>
      {!storageAvailable && <p className="admin-warning">The database is unavailable. Default text is shown and cannot be saved right now.</p>}
      <section className="admin-card ip-editor-card">
        <div className="admin-form-group"><label htmlFor="page-title">Page title</label><input id="page-title" value={page.title} maxLength={100} required onChange={event => set({ title: event.target.value })} /></div>
        <div className="admin-form-group"><label htmlFor="page-intro">Short introduction</label><input id="page-intro" value={page.intro} maxLength={300} onChange={event => set({ intro: event.target.value })} /></div>
        <div className="ip-editor-style">
          <div className="admin-form-group"><label htmlFor="page-align">Heading position</label><select id="page-align" value={page.align} onChange={event => set({ align: event.target.value as SitePage['align'] })}><option value="center">Centre</option><option value="left">Left</option></select></div>
          <div className="admin-form-group"><label htmlFor="page-size">Text size</label><select id="page-size" value={page.textSize} onChange={event => set({ textSize: event.target.value as SitePage['textSize'] })}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></div>
        </div>
      </section>

      <section className="admin-card ip-editor-card">
        {slug === 'faqs' ? (
          <>
            {page.items.map((item, index) => (
              <fieldset className="admin-variant-row" key={index}>
                <legend>Question {index + 1}</legend>
                <div className="admin-form-group"><label htmlFor={`faq-q-${index}`}>Question</label><input id={`faq-q-${index}`} value={item.question} maxLength={200} required onChange={event => setItem(index, { question: event.target.value })} /></div>
                <div className="admin-form-group"><label htmlFor={`faq-a-${index}`}>Answer</label><textarea id={`faq-a-${index}`} value={item.answer} maxLength={2000} rows={3} required onChange={event => setItem(index, { answer: event.target.value })} /></div>
                <div className="ip-editor-tools">
                  <button type="button" className="admin-btn-secondary" disabled={index === 0} onClick={() => move(index, -1)}>Move up</button>
                  <button type="button" className="admin-btn-secondary" disabled={index === page.items.length - 1} onClick={() => move(index, 1)}>Move down</button>
                  <button type="button" className="admin-btn-danger" onClick={() => set({ items: page.items.filter((_, i) => i !== index) })}>Remove</button>
                </div>
              </fieldset>
            ))}
            <button type="button" className="admin-btn-secondary" disabled={page.items.length >= 40} onClick={() => set({ items: [...page.items, { question: '', answer: '' }] })}>+ Add question</button>
          </>
        ) : (
          <div className="admin-form-group">
            <label htmlFor="page-body">Page text</label>
            <div className="ip-editor-tools">{TOOLS.map(tool => <button type="button" className="admin-btn-secondary" key={tool.label} onClick={() => format(tool)}>{tool.label}</button>)}</div>
            <textarea id="page-body" ref={area} value={page.body} maxLength={20000} rows={20} required onChange={event => set({ body: event.target.value })} />
            <p className="admin-hint">Select some words, then press a button to style them. Leave an empty line between paragraphs.</p>
          </div>
        )}
      </section>

      {error && <p className="admin-error" role="alert">{error}</p>}
      {message && <p className="admin-warning" role="status">{message}</p>}
      <div className="ip-editor-tools">
        <button className="admin-btn-primary" type="submit" disabled={saving || !storageAvailable}>{saving ? 'Saving…' : 'Save page'}</button>
        <Link className="admin-btn-secondary" href={`/${slug}`} target="_blank" rel="noopener noreferrer">View saved page ↗</Link>
      </div>

      <h2 className="ip-editor-preview-title">Live preview</h2>
      <div className="ip-editor-preview"><PageContent page={page} /></div>
    </form>
  );
}
