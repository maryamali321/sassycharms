'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import type {GiftingSettings} from '@/lib/gifting-config';

export default function GiftingUnboxing({settings,className=''}:{settings:GiftingSettings;className?:string}) {
 const root=useRef<HTMLDivElement>(null);const video=useRef<HTMLVideoElement>(null);const manualUntil=useRef(0);
 const [open,setOpen]=useState(false);const [visible,setVisible]=useState(false);const [reduced,setReduced]=useState(false);const [videoError,setVideoError]=useState(false);
 useEffect(()=>{const media=matchMedia('(prefers-reduced-motion: reduce)');const update=()=>setReduced(media.matches);update();media.addEventListener('change',update);return()=>media.removeEventListener('change',update);},[]);
 useEffect(()=>{let intersecting=false;const update=()=>setVisible(intersecting && document.visibilityState==='visible');const observer=new IntersectionObserver(([entry])=>{intersecting=entry.isIntersecting;update();},{threshold:.15});if(root.current)observer.observe(root.current);document.addEventListener('visibilitychange',update);return()=>{observer.disconnect();document.removeEventListener('visibilitychange',update);};},[]);
 useEffect(()=>{if(!visible || reduced)return;const entrance=setTimeout(()=>{if(Date.now()>manualUntil.current)setOpen(true);},650);const loop=setInterval(()=>{if(Date.now()>manualUntil.current)setOpen(value=>!value);},4300);return()=>{clearTimeout(entrance);clearInterval(loop);};},[visible,reduced]);
 useEffect(()=>{const element=video.current;if(!element)return;if(visible && !reduced)element.play().catch(()=>{});else element.pause();},[visible,reduced,settings.videoUrl,videoError]);
 useEffect(()=>setVideoError(false),[settings.videoUrl]);
 const showVideo=Boolean(settings.videoUrl && !reduced && !videoError && visible);
 return <div ref={root} className={`gs-unboxing ${open?'is-open':''} ${visible?'is-visible':''} ${className}`} data-open={open} data-active={visible} onPointerDown={event=>event.stopPropagation()} aria-label="Sassy Charms gift-unboxing preview">
   <div className="gs-gift-glow" aria-hidden="true" />
   {showVideo?<video ref={video} className="gs-gift-video" src={settings.videoUrl} poster={settings.posterUrl || settings.openImageUrl} muted playsInline loop preload="none" onError={()=>setVideoError(true)} aria-label="Gifting Studio unboxing film" />:<div className="gs-gift-layers">
    <Image className="gs-gift-open" src={settings.openImageUrl} alt="Open dusty-pink Sassy Charms gift box with velvet-lined jewellery and delicate flowers" fill sizes="(max-width:700px) 90vw, 560px" style={{objectFit:'contain'}} />
    <Image className="gs-gift-base" src={settings.closedImageUrl} alt="" aria-hidden="true" fill sizes="(max-width:700px) 90vw, 560px" style={{objectFit:'contain'}} />
    <Image className="gs-gift-lid" src={settings.closedImageUrl} alt="" aria-hidden="true" fill sizes="(max-width:700px) 90vw, 560px" style={{objectFit:'contain'}} />
   </div>}
   {!showVideo&&<button className="gs-unwrap" type="button" aria-label={open?'Close gift preview':'Open gift preview'} aria-pressed={open} onClick={()=>{manualUntil.current=Date.now()+12000;setOpen(value=>!value);}}>{open?'Wrap it again ↻':'Unwrap a little joy ↗'}</button>}
 </div>;
}
