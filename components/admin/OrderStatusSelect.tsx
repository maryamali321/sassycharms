'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ORDER_TRANSITIONS, PAYMENT_STATUSES } from '@/lib/order-status';

export default function OrderStatusSelect({orderId,status,field='status'}:{orderId:string;status:string;field?:'status'|'paymentStatus'}) {
  const router=useRouter();
  const [current,setCurrent]=useState(status==='packed'?'processing':status);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const options=field==='status'?[current,...(ORDER_TRANSITIONS[current] || [])]:PAYMENT_STATUSES;
  return <span><select value={current} disabled={saving || options.length===1} aria-label={field==='status'?'Order status':'Payment status'} className="admin-status-select" onChange={async event=>{
    const next=event.target.value;setSaving(true);setError('');
    try {const res=await fetch(`/api/admin/orders/${orderId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({[field]:next})});const data=await res.json();if(!res.ok)throw new Error(data.message||'Update failed.');setCurrent(next);router.refresh();}catch(err){setError(err instanceof Error?err.message:'Update failed.');}finally{setSaving(false);}
  }}>{options.map(option=><option key={option} value={option}>{option.charAt(0).toUpperCase()+option.slice(1)}</option>)}</select>{error&&<span role="alert" style={{display:'block',fontSize:12,color:'#8b173b'}}>{error}</span>}</span>;
}
