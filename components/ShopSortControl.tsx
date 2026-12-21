'use client';

import {useEffect,useId,useRef,useState,type KeyboardEvent} from 'react';

export type SortOption='newest'|'price-asc'|'price-desc'|'name-asc';
const OPTIONS:{value:SortOption;label:string}[]=[
 {value:'newest',label:'Newest arrivals'},
 {value:'price-asc',label:'Price: Low to High'},
 {value:'price-desc',label:'Price: High to Low'},
 {value:'name-asc',label:'Name: A–Z'},
];

export default function ShopSortControl({value,onChange}:{value:SortOption;onChange:(value:SortOption)=>void}){
 const [open,setOpen]=useState(false);const root=useRef<HTMLDivElement>(null);const trigger=useRef<HTMLButtonElement>(null);const list=useRef<HTMLDivElement>(null);const id=useId();
 const selected=Math.max(0,OPTIONS.findIndex(option=>option.value===value));
 function close(restore=false){setOpen(false);if(restore)trigger.current?.focus({preventScroll:true});}
 useEffect(()=>{
  if(!open)return;
  list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')[selected]?.focus({preventScroll:true});
  const outside=(event:PointerEvent)=>{if(!root.current?.contains(event.target as Node))setOpen(false);};
  document.addEventListener('pointerdown',outside);return()=>document.removeEventListener('pointerdown',outside);
 },[open,selected]);
 function keyboard(event:KeyboardEvent<HTMLDivElement>){
  if(event.key==='Escape'){event.preventDefault();close(true);return;}
  if(event.key==='Tab'){close(true);return;}
  const options=Array.from(list.current?.querySelectorAll<HTMLButtonElement>('[role="option"]')||[]);const current=options.indexOf(document.activeElement as HTMLButtonElement);
  let next=-1;if(event.key==='ArrowDown')next=(current+1)%options.length;if(event.key==='ArrowUp')next=(current-1+options.length)%options.length;if(event.key==='Home')next=0;if(event.key==='End')next=options.length-1;
  if(next>=0){event.preventDefault();options[next]?.focus({preventScroll:true});}
 }
 return <div className="se-sort-wrap" ref={root}>
  <button ref={trigger} type="button" className="se-sort" role="combobox" aria-label="Sort products" aria-describedby={`${id}-value`} aria-haspopup="listbox" aria-controls={`${id}-options`} aria-expanded={open} onClick={()=>setOpen(current=>!current)} onKeyDown={event=>{if(['ArrowDown','ArrowUp','Enter',' '].includes(event.key)){event.preventDefault();setOpen(true);}if(event.key==='Escape'){event.preventDefault();close();}}}>
   <span id={`${id}-value`}>{OPTIONS[selected].label}</span><svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
  </button>
  {open&&<div ref={list} id={`${id}-options`} className="se-sort-options" role="listbox" aria-label="Sort order" onKeyDown={keyboard}>{OPTIONS.map(option=><button type="button" role="option" key={option.value} aria-selected={option.value===value} tabIndex={-1} onClick={()=>{onChange(option.value);close(true);}}><span className="se-sort-check" aria-hidden="true">{option.value===value?'✓':''}</span>{option.label}</button>)}</div>}
 </div>;
}
