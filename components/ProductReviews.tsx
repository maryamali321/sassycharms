'use client';

import {useCallback,useEffect,useState,type FormEvent} from 'react';
import type {ReviewFeed} from '@/lib/reviews';

async function fetchReviews(productId:string,signal?:AbortSignal):Promise<ReviewFeed>{
 const response=await fetch(`/api/products/${productId}/reviews`,{cache:'no-store',signal});const data=await response.json();if(!response.ok)throw new Error(data.message||'Could not load reviews.');return data;
}

export default function ProductReviews({productId}:{productId:string}){
 const [feed,setFeed]=useState<ReviewFeed|null>(null),[loadError,setLoadError]=useState(''),[writing,setWriting]=useState(false),[saving,setSaving]=useState(false),[message,setMessage]=useState(''),[formError,setFormError]=useState('');
 const load=useCallback((signal?:AbortSignal)=>fetchReviews(productId,signal).then(data=>{if(!signal?.aborted){setFeed(data);setLoadError('');}}).catch(error=>{if(!signal?.aborted)setLoadError(error instanceof Error?error.message:'Could not load reviews.');}),[productId]);
 useEffect(()=>{const controller=new AbortController();void load(controller.signal);return()=>controller.abort();},[load]);
 async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();if(saving)return;const form=event.currentTarget;const fields=new FormData(form);setSaving(true);setFormError('');setMessage('');try{const response=await fetch(`/api/products/${productId}/reviews`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:fields.get('name'),rating:Number(fields.get('rating')),body:fields.get('body'),website:fields.get('website')})});const data=await response.json();if(!response.ok)throw new Error(data.message||'Could not submit your review.');setMessage(data.message);setWriting(false);form.reset();}catch(error){setFormError(error instanceof Error?error.message:'Could not submit your review. Please retry.');}finally{setSaving(false);}}
 return <section className="product-reviews" aria-labelledby="reviews-title">
  <div className="pr-heading"><div><p className="pr-eyebrow">THE CHARM CHECK</p><h2 id="reviews-title">Your words. <em>Our favourite sparkle.</em></h2><p className="pr-summary">{feed?.count?<><span aria-hidden="true">★</span> <strong>{feed.average} / 5</strong> · {feed.count} customer {feed.count===1?'review':'reviews'}</>:feed?'Customer reviews':'Loading customer reviews…'}</p></div><button className="pr-write" type="button" aria-expanded={writing} aria-controls="review-form" onClick={()=>{setWriting(!writing);setMessage('');}}> {writing?'Close form':'Write a review'} <span aria-hidden="true">↗</span></button></div>
  {message&&<p className="pr-notice" role="status">{message}</p>}
  <form id="review-form" className="pr-form" hidden={!writing} onSubmit={submit} aria-busy={saving}>
   <fieldset disabled={saving}><legend>Your rating</legend><div className="pr-rating">{[1,2,3,4,5].map(rating=><label key={rating}><input type="radio" name="rating" value={rating} aria-label={`${rating} ${rating===1?'star':'stars'}`} required/><span>{rating} <span aria-hidden="true">★</span></span></label>)}</div></fieldset>
   <label>Your name<input name="name" required minLength={2} maxLength={60} autoComplete="name" placeholder="Your first name" disabled={saving}/></label>
   <label>Your review<textarea name="body" required minLength={10} maxLength={1500} rows={4} placeholder="The fit, the finish, the little details. Tell us what you think." disabled={saving}/></label>
   <div className="pr-honeypot" aria-hidden="true"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   <p>Your name and review will be public after approval. Please keep phone numbers and order details private.</p>
   {formError&&<p className="pr-notice" role="alert">{formError}</p>}
   <button className="pr-write" type="submit" disabled={saving}>{saving?'Sending…':'Submit review'}</button>
  </form>
  {loadError?<div className="pr-empty" role="alert"><p>{loadError}</p><button type="button" className="pr-retry" onClick={()=>void load()}>Try again</button></div>:feed?.count===0?<div className="pr-empty"><span aria-hidden="true">✧</span><h3>Be the first to spill the sparkle.</h3><p>Have this piece? We’d love your honest review.</p></div>:feed?<><div className="pr-list">{feed.reviews.map(review=><article className="pr-card" key={review.id}><div className="pr-card-top"><strong>{review.name}</strong><span aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}<span aria-hidden="true">{'☆'.repeat(5-review.rating)}</span></span></div><p>{review.body}</p><time dateTime={review.createdAt}>{new Intl.DateTimeFormat('en-GB',{month:'short',year:'numeric',timeZone:'Asia/Karachi'}).format(new Date(review.createdAt))}</time></article>)}</div>{feed.count>20&&<p className="pr-summary">Showing the 20 most recent reviews.</p>}</>:null}
 </section>;
}
