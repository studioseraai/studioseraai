'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import s from './WhatsAppConcierge.module.css';

const MESSAGE = "Hi Studio Seraai! I'd love to see how an artwork could look in my space. Can you help me choose and visualize one?";
const rawNumber = process.env.NEXT_PUBLIC_SERAAI_WHATSAPP_NUMBER || '';
const digits = rawNumber.replace(/[^0-9]/g,'').replace(/^00/,'');
const phone = /^03\d{9}$/.test(digits) ? '92'+digits.slice(1) : digits;
const whatsappReady = /^[1-9]\d{9,14}$/.test(phone);
const whatsappLink = whatsappReady ? 'https://wa.me/'+phone+'?text='+encodeURIComponent(MESSAGE) : '';

// Use WhatsApp's universal link on phones; desktop goes straight to WhatsApp Web.
function routeChat(event:React.MouseEvent<HTMLAnchorElement>,message:string){
 const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 if(!mobile)event.currentTarget.href='https://web.whatsapp.com/send?phone='+phone+'&text='+encodeURIComponent(message);
 else event.currentTarget.href='https://wa.me/'+phone+'?text='+encodeURIComponent(message);
}
const GENERAL_MESSAGE="Hi Studio Seraai! I'd like to learn more about your artworks.";
function WhatsAppMark(){
 return <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>;
}
export default function WhatsAppConcierge(){
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  let seen=false;
  try{seen=sessionStorage.getItem('seraai-concierge-seen')==='yes';}catch{}
  if(seen)return;
  const timer=window.setTimeout(()=>{
   setOpen(true);
   try{sessionStorage.setItem('seraai-concierge-seen','yes');}catch{}
  },4500);
  return ()=>window.clearTimeout(timer);
 },[]);
 return <aside className={s.widget} aria-label="Studio Seraai art concierge">
  {open&&<div className={s.popup} id="seraai-concierge-message">
   <button className={s.close} type="button" aria-label="Dismiss message" onClick={()=>setOpen(false)}>×</button>
   <p className={s.kicker}>STUDIO SERAAI · ART CONCIERGE</p>
   <h2>Wonder how art would look in your space?</h2>
   <p className={s.detail}>Share a photo of your wall. We'll help you imagine the perfect artwork.</p>
   {whatsappReady
    ? <a className={s.action} href={whatsappLink} target="_blank" rel="noopener noreferrer" onClick={e=>{routeChat(e,MESSAGE);setOpen(false);}}>Chat on WhatsApp <span aria-hidden="true">↗</span></a>
    : <Link className={s.action} href="/contact" onClick={()=>setOpen(false)}>Send an inquiry <span aria-hidden="true">↗</span></Link>}
  </div>}
  {whatsappReady?<a className={s.fab} href={'https://wa.me/'+phone+'?text='+encodeURIComponent(GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" aria-label="Chat with Studio Seraai on WhatsApp" onClick={e=>{routeChat(e,GENERAL_MESSAGE);setOpen(false);}}><WhatsAppMark/></a>:<Link className={s.fab} href="/contact" aria-label="Contact Studio Seraai"><WhatsAppMark/></Link>}
 </aside>;
}
