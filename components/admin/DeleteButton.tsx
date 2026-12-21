'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconTrash } from './icons';

export default function DeleteButton({ url, confirmText }: { url: string; confirmText: string }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [error,setError]=useState('');

  async function handleDelete() {
    if (!window.confirm(confirmText)) return;
    setDeleting(true);
    setError('');
    try {
      const response=await fetch(url, { method: 'DELETE' });
      if(!response.ok){const data=await response.json().catch(()=>null);throw new Error(data?.message || 'Could not delete. Please retry.');}
      router.refresh();
    } catch(error) {
      setError(error instanceof Error?error.message:'Could not delete. Please retry.');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <span><button type="button" className="admin-btn-danger" onClick={handleDelete} disabled={deleting}>
      <IconTrash size={13} />
      {deleting ? 'Deleting…' : 'Delete'}
    </button>{error&&<span className="admin-error" role="alert">{error}</span>}</span>
  );
}
