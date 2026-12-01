'use client';
import {useEffect,useRef} from 'react';

type InstagramWindow=Window&{instgrm?:{Embeds?:{process:()=>void}}};
export default function InstagramGallery({posts}:{posts:string[]}){
 const container=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  let disposed=false;
  let observer:IntersectionObserver|undefined;
  const win=window as InstagramWindow;
  let script:HTMLScriptElement|undefined;
  const process=()=>{if(!disposed)win.instgrm?.Embeds?.process();};
  const start=()=>{
   if(disposed)return;
   if(win.instgrm?.Embeds){process();return;}
   script=document.querySelector<HTMLScriptElement>('script[src="https://www.instagram.com/embed.js"]')||undefined;
   if(!script){script=document.createElement('script');script.src='https://www.instagram.com/embed.js';script.async=true;script.addEventListener('load',process,{once:true});document.body.appendChild(script);}
   else script.addEventListener('load',process,{once:true});
  };
  if(container.current&&'IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer?.disconnect();start();}},{rootMargin:'350px'});
   observer.observe(container.current);
  }else start();
  return()=>{disposed=true;observer?.disconnect();script?.removeEventListener('load',process);};
 },[posts]);
 return <div ref={container} style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,326px),1fr))',gap:'20px',alignItems:'start',marginTop:'24px'}}>
  {posts.map((url,index)=><article key={url} style={{minWidth:0,display:'flex',flexDirection:'column',gap:8}}>
   <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14" style={{background:'#fff',border:'1px solid #e0d7ca',borderRadius:3,margin:0,width:'100%',maxWidth:'100%',minWidth:0,padding:0}}>
    <a href={url} target="_blank" rel="noopener noreferrer" style={{display:'flex',minHeight:200,alignItems:'center',justifyContent:'center',padding:20,textAlign:'center',color:'#6c503b',textDecoration:'none'}}>View original Instagram post {index+1} ↗</a>
   </blockquote>
   <a href={url} target="_blank" rel="noopener noreferrer" style={{fontSize:11,color:'#6c503b',letterSpacing:'.08em',textDecoration:'none',padding:'4px 0'}}>VIEW ON INSTAGRAM ↗</a>
  </article>)}
 </div>;
}
