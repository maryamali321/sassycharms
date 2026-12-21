'use client';
import {useEffect,useRef,useState} from 'react';
type Promotion={code:string;discountType:'percent'|'fixed';value:number;minOrderAmount:number;expiresAt:string|null;eligibility?:string};
const money=(value:number)=>value.toLocaleString('en-PK');
export default function AnnouncementBar(){
 const [coupon,setCoupon]=useState<Promotion|null>(null),[copied,setCopied]=useState(false),[copyError,setCopyError]=useState(false);
 const bar=useRef<HTMLDivElement>(null);const copiedTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>{
  const controller=new AbortController();let request:AbortController|null=null;
  async function refresh(){if(document.visibilityState!=='visible')return;request?.abort();request=new AbortController();try{const response=await fetch('/api/coupons/announcement',{cache:'no-store',signal:request.signal});const data=await response.json();if(!controller.signal.aborted)setCoupon(response.ok?data.coupon:null);}catch(error){if(!controller.signal.aborted&&!(error instanceof DOMException&&error.name==='AbortError'))setCoupon(null);}}
  void refresh();const poll=setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh);
  return()=>{controller.abort();request?.abort();clearInterval(poll);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('focus',refresh);};
 },[]);
 useEffect(()=>{
  const root=document.documentElement;const update=()=>root.style.setProperty('--announcement-height',`${bar.current?.getBoundingClientRect().height||0}px`);update();const observer=new ResizeObserver(update);if(bar.current)observer.observe(bar.current);
  return()=>{observer.disconnect();root.style.removeProperty('--announcement-height');};
 },[coupon]);
 useEffect(()=>{setCopied(false);setCopyError(false);if(!coupon?.expiresAt)return;const remaining=Date.parse(coupon.expiresAt)-Date.now();const timer=setTimeout(()=>{if(coupon.expiresAt&&Date.now()>=Date.parse(coupon.expiresAt))setCoupon(null);},Math.min(Math.max(remaining,0),2147483647));return()=>clearTimeout(timer);},[coupon?.code,coupon?.expiresAt]);
 useEffect(()=>()=>{if(copiedTimer.current)clearTimeout(copiedTimer.current);},[]);
 if(!coupon)return null;
 const discount=coupon.discountType==='percent'?`${money(coupon.value)}% off`:`Rs. ${money(coupon.value)} off`;
 const minimum=coupon.minOrderAmount?` Rs. ${money(coupon.minOrderAmount)}+`:'';
 const expiry=coupon.expiresAt?new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',timeZone:'Asia/Karachi'}).format(new Date(coupon.expiresAt)):null;
 return <div ref={bar} className="announcement-bar" role="region" aria-label="Current offer">
  <span>{discount}{minimum}</span>
  <button type="button" className="announcement-code" aria-label={`Copy coupon code ${coupon.code}`} onClick={async()=>{try{await navigator.clipboard.writeText(coupon.code);setCopied(true);setCopyError(false);if(copiedTimer.current)clearTimeout(copiedTimer.current);copiedTimer.current=setTimeout(()=>setCopied(false),2500);}catch{setCopyError(true);}}}>{coupon.code}<span aria-hidden="true">{copied?'✓':'⧉'}</span></button>
  {expiry&&<span className="announcement-expiry">Ends {expiry}</span>}
  {coupon.eligibility&&<span className="announcement-eligibility">{coupon.eligibility}</span>}
  <span className="sr-only" role="status">{copyError?`Copy ${coupon.code} and enter it in your bag.`:copied?'Coupon code copied. Apply it in your bag.':''}</span>
 </div>;
}
