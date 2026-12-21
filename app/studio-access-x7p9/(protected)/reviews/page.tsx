import Link from 'next/link';
import type {Metadata} from 'next';
import {getDb} from '@/lib/mongodb';
import {REVIEW_STATUSES,type ReviewDocument,type ReviewStatus} from '@/lib/reviews';
import ReviewActions from '@/components/admin/ReviewActions';

export const metadata:Metadata={title:'Customer reviews'};
export default async function ReviewsPage({searchParams}:{searchParams:Promise<{status?:string}>}){
 const params=await searchParams;const status:ReviewStatus=REVIEW_STATUSES.includes(params.status as ReviewStatus)?params.status as ReviewStatus:'pending';
 const reviews=await(await getDb()).collection<ReviewDocument>('reviews').find({status}).sort({createdAt:-1,_id:-1}).limit(100).toArray();
 return <div className="admin-page"><div className="admin-page-header"><div><h1>Customer reviews</h1><p>Approve customer submissions to publish them on their product page.</p></div></div><nav className="admin-review-tabs" aria-label="Review status">{REVIEW_STATUSES.map(value=><Link key={value} href={`/studio-access-x7p9/reviews?status=${value}`} aria-current={status===value?'page':undefined}>{value.charAt(0).toUpperCase()+value.slice(1)}</Link>)}</nav><div className="admin-reviews">{reviews.length===0?<p>No {status} reviews.</p>:reviews.map(review=><article className="admin-review" key={String(review._id)}><div className="admin-review-top"><div><Link href={`/shop/${review.productSlug}`} target="_blank" rel="noopener noreferrer">{review.productName} ↗</Link><h2>{review.name}</h2></div><span aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}</span></div><p className="admin-review-body">{review.body}</p><p className="admin-review-date">{new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'Asia/Karachi'}).format(new Date(review.createdAt))}</p><ReviewActions id={String(review._id)} status={review.status}/></article>)}</div>{reviews.length===100&&<p>Showing the 100 latest {status} reviews.</p>}</div>;
}
