'use client';
import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {OrderStatus} from '@/lib/types';
import {BUSINESS} from '@/lib/business';
type TrackedOrder={orderNumber:string;status:OrderStatus;total:number;createdAt:string};
const STEPS=[{status:'pending',label:'Pending',copy:'Your order is received and awaiting confirmation.'},{status:'confirmed',label:'Confirmed',copy:'Your order is confirmed. A little joy is on the way.'},{status:'processing',label:'Preparing',copy:'We are getting your little favourites ready.'},{status:'shipped',label:'On its way',copy:'Your order has been dispatched.'},{status:'delivered',label:'Delivered',copy:'Your sparkle has arrived. Enjoy your new favourites!'}];
export default function TrackOrderForm(){
 const [order,setOrder]=useState<TrackedOrder|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
 const result=useRef<HTMLDivElement>(null);const pending=useRef<AbortController|null>(null);
 useEffect(()=>()=>pending.current?.abort(),[]);
 useEffect(()=>{if(order){result.current?.focus({preventScroll:true});result.current?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});}},[order]);
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();pending.current?.abort();const controller=new AbortController();pending.current=controller;const fields=new FormData(event.currentTarget);setLoading(true);setError('');setOrder(null);try{const response=await fetch('/api/orders/lookup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({orderNumber:fields.get('orderNumber'),phone:fields.get('phone')}),signal:controller.signal});const data=await response.json();if(!response.ok)throw new Error(data.message||'We could not find that order. Check your details and try again.');setOrder(data.order);}catch(error){if(!controller.signal.aborted)setError(error instanceof Error?error.message:'Could not check your order. Please try again.');}finally{if(!controller.signal.aborted)setLoading(false);}}
 const status=order?.status==='packed'?'processing':order?.status;
 const cancelled=status==='cancelled';const active=STEPS.findIndex(step=>step.status===status);const current=STEPS[active];
 return <div className="track-box">
  <p className="track-eyebrow">THE WAIT IS ALMOST OVER</p><h2>Track your order</h2><p className="track-form-intro">Your order number + the phone number you checked out with. That's all we need.</p>
  <form className="track-form" onSubmit={submit} aria-busy={loading}>
   <label htmlFor="track-order">Order number<input id="track-order" name="orderNumber" placeholder="e.g. SC-ABC123" autoCapitalize="characters" spellCheck={false} required /></label>
   <label htmlFor="track-phone">Phone number<input id="track-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="03xx xxxxxxx" required /></label>
   <button type="submit" disabled={loading}>{loading?'Finding your sparkle…':'Track my order'}<span aria-hidden="true">↗</span></button>
  </form>
  {error&&<p className="track-error" role="alert">{error}</p>}
  {order&&<div className={`track-result${cancelled?' is-cancelled':''}`} ref={result} tabIndex={-1} role="region" aria-label="Order tracking result">
   <div className="track-result-top"><span className="track-order-id">{order.orderNumber}</span><span className="track-status" data-status={status}>{cancelled?'Cancelled':current?.label||'Status update'}</span></div>
   <h3>{cancelled?'This one was cancelled.':status==='delivered'?'Hello, new favourites!':status==='pending'?"You're on our list.":'A little closer to you.'}</h3>
   <p>{cancelled?"This order is cancelled and won't be delivered. Questions? We're here to help.":current?.copy||'Contact us for the latest update.'}</p>
   <p className="track-total">Order total <strong>Rs. {order.total.toLocaleString('en-PK')}</strong></p>
   {!cancelled&&<ol className="track-steps" aria-label="Order progress">{STEPS.map((step,index)=><li key={step.status} className={`${index<active?'is-done ':''}${index===active?'is-current':''}`} aria-current={index===active?'step':undefined}><span className="track-step-dot" aria-hidden="true">{index<active?'✓':String(index+1).padStart(2,'0')}</span><span>{step.label}</span></li>)}</ol>}
  </div>}
  <div className="track-help"><span>Need a little help?</span><a href={BUSINESS.whatsappUrl} target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a></div>
  <div className="track-guide" aria-label="Order status guide"><span>Pending</span><span>Confirmed</span><span>Delivered</span><span>Cancelled</span></div>
 </div>;
}
