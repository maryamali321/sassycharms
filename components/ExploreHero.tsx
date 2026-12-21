import Image from 'next/image';
import type {GiftingSettings} from '@/lib/gifting-config';
export default function ExploreHero({category,gifting}:{category:string;gifting:GiftingSettings}) {
 const src=category==='gifting-studio'?gifting.closedImageUrl:category==='waist-chains'?'/images/about/products/waist-chains.webp':`/videos/collections/${category==='all'?'bracelets':category}-poster.jpg`;
 return <section className={`se-hero ${category==='gifting-studio'?'se-hero--gift':''}`} aria-labelledby="explore-heading"><div className="se-hero-copy"><h1 id="explore-heading">Shop all</h1><p>Find your new favourite.</p></div><div className="se-hero-art" aria-hidden="true"><Image src={src} alt="" fill sizes="(max-width:700px) 60vw, 650px" style={{objectFit:category==='gifting-studio'||category==='waist-chains'?'contain':'cover'}} /></div></section>;
}
