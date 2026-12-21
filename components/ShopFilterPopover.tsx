'use client';

import {useEffect,useMemo,useRef,useState,type RefObject} from 'react';
import type {Product} from '@/lib/types';

export default function ShopFilterPopover({id,open,onClose,anchor,minPrice,maxPrice,inStockOnly,onApply,onClear,products,activeCat,search}:{
 id:string;open:boolean;onClose:()=>void;anchor:RefObject<HTMLButtonElement|null>;
 minPrice:string;maxPrice:string;inStockOnly:boolean;
 onApply:(min:string,max:string,stock:boolean)=>void;onClear:()=>void;
 products:Product[];activeCat:string;search:string;
}){
 const dialog=useRef<HTMLDialogElement>(null);
 const [min,setMin]=useState(minPrice),[max,setMax]=useState(maxPrice),[stock,setStock]=useState(inStockOnly);
 useEffect(()=>{if(open){setMin(minPrice);setMax(maxPrice);setStock(inStockOnly);}},[open,minPrice,maxPrice,inStockOnly]);
 useEffect(()=>{
  if(!open || !dialog.current)return;
  const panel=dialog.current;const media=matchMedia('(max-width:700px)');const previousOverflow=document.body.style.overflow;
  let modal=false;
  function position(){
   if(!anchor.current)return;
   if(panel.open && modal!==media.matches)panel.close();
   modal=media.matches;
   if(!panel.open){if(modal)panel.showModal();else panel.show();}
   document.body.style.overflow=modal?'hidden':previousOverflow;
   panel.setAttribute('aria-modal',String(modal));
   if(modal){panel.style.removeProperty('left');panel.style.removeProperty('top');panel.style.removeProperty('max-height');return;}
   const rect=anchor.current.getBoundingClientRect();const width=Math.min(360,innerWidth-32);
   const left=Math.max(16,Math.min(rect.left+(rect.width-width)/2,innerWidth-width-16));
   const below=rect.bottom+10;const top=innerHeight-below>=260?below:Math.max(16,rect.top-panel.offsetHeight-10);
   panel.style.left=`${left}px`;panel.style.top=`${top}px`;panel.style.maxHeight=`${Math.max(100,innerHeight-top-16)}px`;
  }
  position();
  function outside(event:PointerEvent){
   const target=event.target as Node;const rect=panel.getBoundingClientRect();
   const inside=panel.contains(target)&&event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
   if(!inside&&!anchor.current?.contains(target))onClose();
  }
  function keyboard(event:KeyboardEvent){if(event.key==='Escape'){event.preventDefault();onClose();anchor.current?.focus({preventScroll:true});}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
  window.addEventListener('resize',position);window.addEventListener('scroll',position,true);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard);window.removeEventListener('resize',position);window.removeEventListener('scroll',position,true);if(panel.open)panel.close();document.body.style.overflow=previousOverflow;};
 },[open,onClose,anchor]);
 const count=useMemo(()=>products.filter(p=>(activeCat==='all'||p.category===activeCat)&&(!min||p.price>=Number(min))&&(!max||p.price<=Number(max))&&(!stock||p.stockQuantity>0)&&(!search.trim()||p.name.toLowerCase().includes(search.trim().toLowerCase()))).length,[products,activeCat,min,max,stock,search]);
 function close(){onClose();anchor.current?.focus({preventScroll:true});}
 return <dialog id={id} ref={dialog} className="se-filter-dialog" aria-labelledby={`${id}-title`} onCancel={event=>{event.preventDefault();close();}}>
  <form onSubmit={event=>{event.preventDefault();onApply(min,max,stock);close();}}>
   <div className="se-filter-heading"><h2 id={`${id}-title`}>Filters</h2><button type="button" className="se-filter-close" aria-label="Close filters" onClick={close}>×</button></div>
   <fieldset><legend>Price range</legend><div className="se-filter-prices"><label>Min price<input type="number" min="0" placeholder="Min" aria-label="Minimum price" value={min} onChange={event=>setMin(event.target.value)} /></label><label>Max price<input type="number" min={min||'0'} placeholder="Max" aria-label="Maximum price" value={max} onChange={event=>setMax(event.target.value)} /></label></div></fieldset>
   <fieldset><legend>Availability</legend><label className="se-filter-stock"><input type="checkbox" checked={stock} onChange={event=>setStock(event.target.checked)} />In stock only</label></fieldset>
   <div className="se-filter-actions"><button type="button" className="se-filter-clear" onClick={()=>{onClear();close();}}>Clear all</button><button type="submit" className="se-filter-apply">Apply filters <span aria-hidden="true">· {count}</span></button></div>
  </form>
 </dialog>;
}
