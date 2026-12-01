'use client';
import {useEffect,useMemo,useRef,useState,type CSSProperties,type TouchEvent} from 'react';
import Link from 'next/link';
import Image,{getImageProps} from 'next/image';
import {formatArtworkDimensions,type Artwork} from '../../lib/gallery/types';
import styles from './CuratedCollectionSlider.module.css';

const CENTER_SIZES='(max-width: 700px) 78vw, (max-width: 1100px) 35vw, min(36vw, 500px)';
const SIDE_SIZES='(max-width: 700px) 1px, (max-width: 1100px) 16vw, min(18vw, 260px)';
const image=(a:Artwork)=>'/api/gallery/image/'+encodeURIComponent(a.photos[0].id);
const wrap=(n:number,count:number)=>((n%count)+count)%count;

export default function CuratedCollectionSlider({artworks,selectedArtworkIds}:{artworks:Artwork[];selectedArtworkIds?:number[]}){
 const works=useMemo(()=>{
  const eligible=artworks.filter(a=>a.photos?.[0]?.id);
  const byId=new Map(eligible.map(a=>[a.id,a]));
  return (selectedArtworkIds?selectedArtworkIds.map(id=>byId.get(id)).filter((a):a is Artwork=>Boolean(a)):[...eligible].sort((a,b)=>Number(b.featured)-Number(a.featured))).slice(0,12);
 },[artworks,selectedArtworkIds]);
 const count=works.length;
 const [index,setIndex]=useState(0);
 const [frameColor,setFrameColor]=useState<'wood'|'black'|'white'|'silver'|'gold'>('wood');
 const [imageRatios,setImageRatios]=useState<Record<number,number>>({});
 const active=count?works[wrap(index,count)]:undefined;
 const sectionRef=useRef<HTMLElement>(null);
 const warmed=useRef(new Set<string>());
 const gesture=useRef<{x:number;y:number}|null>(null);
 const lastSwipe=useRef(0);
 const [near,setNear]=useState(false);
 const [centerReady,setCenterReady]=useState(false);
 useEffect(()=>{
  if(!sectionRef.current)return;
  if(!('IntersectionObserver' in window)){setNear(true);return;}
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect();}},{rootMargin:'300px'});
  observer.observe(sectionRef.current);return ()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!near||!centerReady||count<2)return;
  for(const work of new Set([1,-1].map(offset=>works[wrap(index+offset,count)]))){
   const {props}=getImageProps({src:image(work),alt:'',width:900,height:900,sizes:CENTER_SIZES});
   if(warmed.current.has(props.src))continue;
   warmed.current.add(props.src);
   const preload=new window.Image();
   preload.fetchPriority='low';
   preload.onerror=()=>warmed.current.delete(props.src);
   preload.onload=()=>{
    const ratio=preload.naturalWidth/preload.naturalHeight;
    if(Number.isFinite(ratio)&&ratio>0)setImageRatios(previous=>previous[work.id]===ratio?previous:{...previous,[work.id]:ratio});
   };
   preload.sizes=props.sizes||CENTER_SIZES;preload.srcset=props.srcSet||'';preload.src=props.src;
  }
 },[near,centerReady,index,count,works]);
 const w=Number.parseFloat(String(active?.width??''));
 const h=Number.parseFloat(String(active?.height??''));
 const recordedRatio=Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0?w/h:1;
 const ratio=(active?imageRatios[active.id]:undefined)||recordedRatio;
 const stageStyle={'--art-ratio':ratio,'--center-width':Math.min(450,345*ratio)+'px','--tablet-width':Math.min(340,290*ratio)+'px','--mobile-width':Math.min(400,280*ratio)+'px'} as CSSProperties;
 const rememberImageRatio=(id:number,img:HTMLImageElement)=>{
  const next=img.naturalWidth/img.naturalHeight;
  if(Number.isFinite(next)&&next>0)setImageRatios(previous=>previous[id]===next?previous:{...previous,[id]:next});
 };
 const choose=(next:number)=>{if(count>1)setIndex(wrap(next,count));};
 const swipeStart=(e:TouchEvent<HTMLDivElement>)=>{const touch=e.touches[0];gesture.current=e.touches.length===1&&touch?{x:touch.clientX,y:touch.clientY}:null;};
 const swipeEnd=(e:TouchEvent<HTMLDivElement>)=>{
  const start=gesture.current;gesture.current=null;
  const touch=e.changedTouches[0];if(!start||!touch||count<2)return;
  const dx=touch.clientX-start.x,dy=touch.clientY-start.y;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){lastSwipe.current=Date.now();choose(index+(dx<0?1:-1));}
 };
 const preview=(offset:number)=>{
  const a=works[wrap(index+offset,count)];
  if(!a)return null;
  return <button key={offset} type="button" className={styles.preview} data-distance={Math.abs(offset)} disabled={count<2||a.id===active?.id} onClick={()=>choose(index+offset)} aria-label={'Select '+a.title}>
   <Image src={image(a)} alt={a.title} width={540} height={540} sizes={SIDE_SIZES} loading="lazy" onLoad={e=>rememberImageRatio(a.id,e.currentTarget)}/>
  </button>;
 };
 const dimensions=active?formatArtworkDimensions(active):'';
 return <section ref={sectionRef} className={styles.section} id="collections" aria-labelledby="collection-title">
  <div className={styles.architecture} aria-hidden="true"/>
  <div className={styles.intro}><h2 id="collection-title">Beyond the Ordinary.<br/><em>Into Art.</em></h2></div>
  {count>0&&active?<>

   <div className={styles.stage} style={stageStyle} aria-label="Featured artworks" onTouchStart={swipeStart} onTouchEnd={swipeEnd} onTouchCancel={()=>{gesture.current=null;}} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(index+(e.key==='ArrowLeft'?-1:1));}}}>
    <button className={styles.arrow} type="button" onClick={()=>choose(index-1)} disabled={count<2} aria-label="Previous artwork">←</button>
    <div className={styles.previewSide}>{[-2,-1].map(preview)}</div>
    <div className={styles.center}>
     <Link className={styles.fixedFrame} href={'/artworks/'+active.id} data-frame={frameColor} aria-label={'View '+active.title} title="Open artwork details" onClick={e=>{if(Date.now()-lastSwipe.current<450)e.preventDefault();}}>
      <span className={styles.frameSurface}>
       <Image key={active.id} className={styles.centerImage} src={image(active)} alt={active.title} width={900} height={900} sizes={CENTER_SIZES} loading="lazy" fetchPriority="auto" onLoad={e=>{setCenterReady(true);rememberImageRatio(active.id,e.currentTarget)}}/>
      </span>
     </Link>
    </div>
    <div className={styles.previewSide}>{[1,2].map(preview)}</div>
    <button className={styles.arrow} type="button" onClick={()=>choose(index+1)} disabled={count<2} aria-label="Next artwork">→</button>
   </div>
   <div className={styles.caption} aria-live="polite">
    <strong>{active.title}</strong>
    <small>{active.artist||'STUDIO SERAAI'}</small>
    {(active.medium||dimensions)&&<span className={styles.artDetails}>{[active.medium,dimensions].filter(Boolean).join(' · ')}</span>}
    <small className={styles.price}>Price: Contact the gallery</small>
   </div>
   <div className={styles.footer}>
    <div className={styles.framePicker} role="group" aria-label="Center painting frame finish"><span>FRAME</span>{(['wood','black','white','silver','gold'] as const).map(color=><button key={color} className={styles.frameChoice} type="button" data-color={color} aria-pressed={frameColor===color} onClick={()=>setFrameColor(color)}><i aria-hidden="true"/>{color.toUpperCase()}</button>)}</div>
    <span className={styles.counter} aria-live="polite">{String(index+1).padStart(2,'0')} <span className={styles.progress}><i style={{width:((index+1)/count)*100+'%'}}/></span> {String(count).padStart(2,'0')}</span>
    <Link className={styles.cta} href="/collections">VIEW COLLECTION <span aria-hidden="true">→</span></Link>
   </div>
  </>:<div className={styles.empty}>The collection is being curated. <Link href="/contact">Inquire with the gallery →</Link></div>}
 </section>;
}
