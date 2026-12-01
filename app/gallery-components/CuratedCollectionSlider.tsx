'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import Link from 'next/link';
import Image, {getImageProps} from 'next/image';
import type {Artwork} from '../../lib/gallery/types';
import styles from './CuratedCollectionSlider.module.css';

const CENTER_SIZES='(max-width: 700px) 82vw, (max-width: 1100px) 38vw, min(30vw, 430px)';
const image=(a:Artwork)=>'/api/gallery/image/'+encodeURIComponent(a.photos[0].id);

/** A fixed central gallery frame: switch the artwork, not the frame. */
export default function CuratedCollectionSlider({artworks,selectedArtworkIds}:{artworks:Artwork[];selectedArtworkIds?:number[]}){
 const works=useMemo(()=>{
  const byId=new Map(artworks.map(a=>[a.id,a]));
  const ordered=selectedArtworkIds ? selectedArtworkIds.map(id=>byId.get(id)).filter((a):a is Artwork=>Boolean(a)) : [...artworks].sort((a,b)=>Number(b.featured)-Number(a.featured)).slice(0,12);
  return ordered.filter(a=>a.photos?.[0]?.id).slice(0,12);
 },[artworks,selectedArtworkIds]);
 const count=works.length;
 const [index,setIndex]=useState(0);
 const [frameColor,setFrameColor]=useState<'wood'|'black'|'white'|'silver'|'gold'>('wood');
 const [imageRatios,setImageRatios]=useState<Record<number,number>>({});
 const active=works[index];
 const sectionRef=useRef<HTMLElement>(null);
 const warmed=useRef(new Set<string>());
 const [near,setNear]=useState(false);
 const [centerReady,setCenterReady]=useState(false);
 useEffect(()=>{
  if(!sectionRef.current)return;
  if(!('IntersectionObserver' in window)){setNear(true);return;}
  const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){setNear(true);observer.disconnect();}},{rootMargin:'220px'});
  observer.observe(sectionRef.current);return ()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  if(!near||!centerReady||count<2)return;
  const requests=new Set([1,-1].map(offset=>works[(index+offset+count)%count]));
  for(const work of requests){
   const {props}=getImageProps({src:image(work),alt:'',width:900,height:900,sizes:CENTER_SIZES});
   if(warmed.current.has(props.src))continue;
   warmed.current.add(props.src);
   const preload=new window.Image();preload.fetchPriority='low';
   preload.onerror=()=>warmed.current.delete(props.src);
   preload.sizes=props.sizes||CENTER_SIZES;preload.srcset=props.srcSet||'';preload.src=props.src;
  }
 },[near,centerReady,index,count,works]);
 // Use catalogued dimensions to shape the frame for portrait, square and landscape works.
 const width=Number.parseFloat(String(active?.width??''));
 const height=Number.parseFloat(String(active?.height??''));
 const recordedRatio=Number.isFinite(width)&&Number.isFinite(height)&&width>0&&height>0 ? width/height : 1;
 // The actual image ratio wins over approximate inventory dimensions when it becomes available.
 const ratio=(active ? imageRatios[active.id] : undefined)||recordedRatio;
 const frameHeight=Math.min(350,Math.round(430/Math.max(ratio,.15)));
 const frameWidth=Math.round(frameHeight*ratio);
 const rememberImageRatio=(id:number,img:HTMLImageElement)=>{
  const next=img.naturalWidth/img.naturalHeight;
  if(Number.isFinite(next)&&next>0)setImageRatios(previous=>previous[id]===next?previous:{...previous,[id]:next});
 };
 const choose=(next:number)=>{if(count>0)setIndex(((next%count)+count)%count);};
 return <section ref={sectionRef} className={styles.section} id="collections" aria-labelledby="collection-title">
  <div className={styles.architecture} aria-hidden="true"/>
  <div className={styles.intro}>
   <p className={styles.kicker}>OUR COLLECTION</p>
   <h2 id="collection-title">Beyond the Ordinary.<br/><em>Into Art.</em></h2>
   <p className={styles.description}>A carefully curated collection of timeless works, from emerging voices to established masters.</p>
  </div>
  {count>0 && active ? <>
   <div className={styles.stage} aria-label="Featured artworks">
    <button className={styles.arrow} type="button" onClick={()=>choose(index-1)} disabled={count<2} aria-label="Previous artwork">←</button>
    <div className={styles.previewSide}>
     {[2,1].map(offset=>{const a=works[((index-offset)%count+count)%count];return <button key={'left-'+offset} type="button" className={styles.preview} disabled={count<2} onClick={()=>choose(index-offset)} aria-label={'Select '+a.title}><Image src={image(a)} alt={a.title} width={360} height={360} sizes="(max-width: 700px) 1px, (max-width: 1100px) 14vw, 17vw" loading="lazy" onLoad={e=>rememberImageRatio(a.id,e.currentTarget)}/></button>})}
    </div>
    <div className={styles.center}>
     <Link className={styles.fixedFrame} style={{width:`min(100%, ${frameWidth}px)`,aspectRatio:String(ratio),maxHeight:`${frameHeight}px`}} href={'/artworks/'+active.id} data-frame={frameColor} aria-label={'View '+active.title} title="Open artwork; hover to zoom" >
      <span className={styles.frameSurface}>
       <Image key={active.id} className={styles.centerImage} src={image(active)} alt={active.title} width={900} height={900} sizes={CENTER_SIZES} loading="lazy" fetchPriority="auto" onLoad={e=>{setCenterReady(true);rememberImageRatio(active.id,e.currentTarget)}}/>
      </span>
     </Link>
     <div className={styles.caption} aria-live="polite"><strong>{active.title}</strong><small>{active.artist||'STUDIO SERAAI'}</small><small className={styles.price}>Price: Contact with the gallery</small></div>
    </div>
    <div className={styles.previewSide}>
     {[1,2].map(offset=>{const a=works[(index+offset)%count];return <button key={'right-'+offset} type="button" className={styles.preview} disabled={count<2} onClick={()=>choose(index+offset)} aria-label={'Select '+a.title}><Image src={image(a)} alt={a.title} width={360} height={360} sizes="(max-width: 700px) 1px, (max-width: 1100px) 14vw, 17vw" loading="lazy"/></button>})}
    </div>
    <button className={styles.arrow} type="button" onClick={()=>choose(index+1)} disabled={count<2} aria-label="Next artwork">→</button>
   </div>
   <div className={styles.footer}>
    <div className={styles.framePicker} role="group" aria-label="Center painting frame finish"><span>FRAME</span>{(['wood','black','white','silver','gold'] as const).map(color=><button key={color} className={styles.frameChoice} type="button" data-color={color} aria-pressed={frameColor===color} onClick={()=>setFrameColor(color)}><i aria-hidden="true"/>{color.toUpperCase()}</button>)}</div>
    <span className={styles.counter} aria-live="polite">{String(index+1).padStart(2,'0')} <span className={styles.progress}><i style={{width:`${((index+1)/count)*100}%`}}/></span> {String(count).padStart(2,'0')}</span>
    <Link className={styles.cta} href="/collections">VIEW COLLECTION <span aria-hidden="true">→</span></Link>
   </div>
  </>:<div className={styles.empty}>The collection is being curated. <Link href="/contact">Inquire with the gallery →</Link></div>}
 </section>;
}
