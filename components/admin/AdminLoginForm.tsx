'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

export default function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message ?? 'Login failed.');
        return;
      }
      router.push('/studio-access-x7p9');
      router.refresh();
    } catch {
      setError('Something went wrong — please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-box" onSubmit={handleSubmit}>
        <Image className="admin-login-logo" src="/logo-sassy.jpg" alt="Sassy Charms" width={76} height={76} />
        <p className="admin-eyebrow">SASSY CHARMS / STORE STUDIO</p>
        <h1>Welcome back.</h1>
        <p className="admin-lead">Your boutique, behind the scenes.</p>
        <div className="admin-form-group">
          <label htmlFor="admin-password">Admin password</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoFocus
            autoComplete="current-password"
            required
          />
        </div>
        {error ? <p className="admin-error" role="alert">{error}</p> : null}
        <button type="submit" className="admin-btn-primary" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log In'}
        </button>
        <Link href="/" className="admin-login-back">Back to the boutique ↗</Link>
      </form>
    </div>
  );
}
