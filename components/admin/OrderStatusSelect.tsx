'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ORDER_TRANSITIONS, PAYMENT_STATUSES, ORDER_STATUS_LABELS } from '@/lib/order-status';

export default function OrderStatusSelect({orderId,status,field='status'}:{orderId:string;status:string;field?:'status'|'paymentStatus'}) {
  const router=useRouter();
  const [selection,setSelection]=useState({source:status,value:status==='packed'?'processing':status});
  const current=selection.source===status?selection.value:(status==='packed'?'processing':status);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState('');
  const allowed=ORDER_TRANSITIONS[current] || [];
  const options=field==='status'?['pending','confirmed','delivered','cancelled','processing','shipped']:PAYMENT_STATUSES;
  return <span><select value={current} disabled={saving || (field==='status' && allowed.length===0)} aria-label={field==='status'?'Order status':'Payment status'} className="admin-status-select" onChange={async event=>{
    const next=event.target.value;setSaving(true);setError('');
    try {const res=await fetch(`/api/admin/orders/${orderId}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({[field]:next})});const data=await res.json();if(!res.ok)throw new Error(data.message||'Update failed.');setSelection({source:status,value:next});router.refresh();}catch(err){setError(err instanceof Error?err.message:'Update failed.');}finally{setSaving(false);}
  }}>{options.map(option=><option key={option} value={option} disabled={field==='status' && option!==current && !allowed.includes(option)}>{field==='status'?ORDER_STATUS_LABELS[option]:option.charAt(0).toUpperCase()+option.slice(1)}</option>)}</select>{saving&&<span className="sr-only" role="status">Saving status</span>}{error&&<span role="alert" style={{display:'block',fontSize:12,color:'#8b173b'}}>{error}</span>}</span>;
}
