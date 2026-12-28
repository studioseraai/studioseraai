'use client';
import {useEffect,useState} from 'react';
import {createPortal} from 'react-dom';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {analyticsAvailable,analyticsPreference,setAnalyticsPreference,syncAnalyticsPage,stopAnalytics,linkEvent,trackGalleryEvent,consentKey,syncMetricoolPage,stopMetricool} from '../../lib/gallery/analytics';
import styles from './GalleryAnalytics.module.css';

export default function GalleryAnalytics(){
 const pathname=usePathname();
 const [ready,setReady]=useState(false);
 const [choice,setChoice]=useState<boolean|null>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  if(!analyticsAvailable()){setReady(false);stopAnalytics();stopMetricool(true);return;}
  setReady(true);const saved=analyticsPreference();setChoice(saved);setOpen(saved===null);
  syncAnalyticsPage();syncMetricoolPage();
  const changed=(event:StorageEvent)=>{
   if(event.key!==consentKey)return;
   const next=analyticsPreference();setChoice(next);setOpen(next===null);
   if(next===true){syncAnalyticsPage();syncMetricoolPage();}else{stopAnalytics(true);stopMetricool(true);}
  };
  window.addEventListener('storage',changed);
  // Public gallery shell unmounts on navigation to the private OS.
  return ()=>{window.removeEventListener('storage',changed);stopAnalytics();stopMetricool();};
 },[pathname]);
 useEffect(()=>{
  if(!ready||choice!==true)return;
  const clicked=(event:MouseEvent)=>{
   if(!(event.target instanceof Element))return;
   const anchor=event.target.closest('a[href]');if(!anchor)return;
   const kind=linkEvent(anchor.getAttribute('href')||'');if(kind)trackGalleryEvent(kind);
  };
  const submitted=(event:SubmitEvent)=>{
   const form=event.target;if(!(form instanceof HTMLFormElement))return;
   try{if(new URL(form.action).pathname==='/search')trackGalleryEvent('gallery_search');}catch{}
  };
  document.addEventListener('click',clicked,true);
  document.addEventListener('submit',submitted,true);
  return()=>{document.removeEventListener('click',clicked,true);document.removeEventListener('submit',submitted,true);};
 },[ready,choice]);
 function choose(value:boolean){setAnalyticsPreference(value);setChoice(value);setOpen(false);if(value){syncAnalyticsPage();syncMetricoolPage();}else stopMetricool(true);}
 if(!ready)return null;
 return <>
  <button type="button" className={styles.preferences} onClick={()=>setOpen(true)}>Analytics preferences</button>
  {open&&createPortal(<aside className={styles.banner} aria-label="Optional website analytics">
   <h2>Website analytics</h2>
   <p>Help us improve your gallery experience by allowing optional Google Analytics and Metricool visitor measurement. Your inquiry details and search text are not sent to analytics. <Link href="/privacy">Privacy policy</Link></p>
   <div className={styles.actions}>
    <button type="button" onClick={()=>choose(false)}>Decline</button>
    <button type="button" onClick={()=>choose(true)}>Allow analytics</button>
   </div>
  </aside>,document.body)}
 </>;
}
