'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';

export default function ReviewActions({id,status}:{id:string;status:string}){
 const [saving,setSaving]=useState(false),[error,setError]=useState('');const router=useRouter();
 async function update(next:'approved'|'hidden'|'delete'){
  if(next==='delete'&&!confirm('Permanently delete this review?'))return;
  setSaving(true);setError('');try{const response=await fetch(`/api/admin/reviews/${id}`,{method:next==='delete'?'DELETE':'PATCH',headers:{'Content-Type':'application/json'},...(next==='delete'?{}:{body:JSON.stringify({status:next})})});if(!response.ok){const data=await response.json();throw new Error(data.message||'Could not save review.');}router.refresh();}catch(error){setError(error instanceof Error?error.message:'Please retry.');}finally{setSaving(false);}
 }
 return <div><div className="admin-review-actions">{status!=='approved'&&<button className="admin-btn-primary" disabled={saving} onClick={()=>void update('approved')}>Approve</button>}{status!=='hidden'&&<button className="admin-btn-secondary" disabled={saving} onClick={()=>void update('hidden')}>Hide</button>}<button className="admin-btn-secondary" disabled={saving} onClick={()=>void update('delete')}>Delete</button></div>{error&&<p className="admin-error" role="alert">{error}</p>}</div>;
}
