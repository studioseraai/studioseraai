'use client';
import {useRef,useState} from 'react';
import Link from 'next/link';
import {ArrowLeft,ArrowRight} from 'lucide-react';
import {formatArtworkDimensions,type Artwork} from '../../../lib/gallery/types';
import {artistHref} from '../../../lib/gallery/seo';
import s from './CollectorsView.module.css';

type Finish='wood'|'black'|'white'|'silver'|'gold';
const finishes:Finish[]=['wood','black','white','silver','gold'];
const source=(art:Artwork)=>art.photos?.[0]?.id?'/api/gallery/image/'+encodeURIComponent(art.photos[0].id):'';
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
function ArtworkFrame({art,finish,preview=false,onMove,onLeave,onEnter,zoomPoint}:{art:Artwork;finish:Finish;preview?:boolean;onMove?:(e:React.PointerEvent<HTMLDivElement>)=>void;onLeave?:()=>void;onEnter?:()=>void;zoomPoint?:{x:number;y:number}|null}){
 const width=Number(art.width),height=Number(art.height);
 const [imageRatio,setImageRatio]=useState(0);
 const ratio=imageRatio||(width>0&&height>0?width/height:1);
 return <div className={preview?s.previewFrame:s.artFrame} data-finish={finish} style={{aspectRatio:String(ratio),width:preview?'100%':`min(100%, ${Math.min(790,Math.max(260,660*ratio))}px)`}}>
  <div className={s.mat}><div className={s.paintingSurface+(source(art)?'':' '+s.noPhotoSurface)} onPointerMove={source(art)?onMove:undefined} onPointerEnter={source(art)?onEnter:undefined} onPointerLeave={onLeave}>{source(art)?<img src={source(art)} alt={preview?'':[art.title,art.artist&&'by '+art.artist,art.medium,art.surface].filter(Boolean).join(' – ')} loading="eager" draggable={false} onLoad={e=>{const image=e.currentTarget;if(image.naturalWidth&&image.naturalHeight)setImageRatio(image.naturalWidth/image.naturalHeight);}}/>:<div className={s.missingPhoto} role="img" aria-label="Artwork photograph coming soon"><span>STUDIO SERAAI</span><strong>Photograph coming soon</strong></div>}{zoomPoint&&source(art)&&<span className={s.zoomTarget} style={{left:zoomPoint.x+'%',top:zoomPoint.y+'%'}} aria-hidden="true"/>}</div></div>
 </div>;
}
export default function CollectorsView({art,related}:{art:Artwork;related:Artwork[]}){
 const [finish,setFinish]=useState<Finish>('wood');
 const rail=useRef<HTMLDivElement>(null);
 const [zoom,setZoom]=useState<{x:number;y:number}|null>(null);
 const zoomMove=(e:React.PointerEvent<HTMLDivElement>)=>{if(e.pointerType==='touch')return;const rect=e.currentTarget.getBoundingClientRect();setZoom({x:clamp((e.clientX-rect.left)/rect.width*100),y:clamp((e.clientY-rect.top)/rect.height*100)});};
 const dimensions=formatArtworkDimensions(art);
 const artworkPath='/artworks/'+art.id;
 const artworkName=[art.title,art.artist&&'by '+art.artist].filter(Boolean).join(' ');
 const inquiryText='Hello Studio Seraai, I would like to know the price and availability of '+artworkName+'.\nhttps://studioseraai.com'+artworkPath;
 const rawPhone=(process.env.NEXT_PUBLIC_SERAAI_WHATSAPP_NUMBER||'').replace(/[^0-9]/g,'').replace(/^00/,'');
 const phone=/^03\d{9}$/.test(rawPhone)?'92'+rawPhone.slice(1):rawPhone;
 const whatsapp=/^[1-9]\d{9,14}$/.test(phone)?'https://wa.me/'+phone+'?text='+encodeURIComponent(inquiryText):'';
 const email='mailto:studioseraai@gmail.com?subject='+encodeURIComponent('Artwork enquiry — '+artworkName)+'&body='+encodeURIComponent(inquiryText);
 const attributes=[['Price','Contact with the gallery'],['Medium',art.medium],['Surface',art.surface],['Theme',art.theme],['Style',art.style],['Dimensions',dimensions]].filter(([,value])=>Boolean(value));
 const move=(direction:number)=>{const list=rail.current;if(!list)return;const first=list.querySelector('a');const distance=first?(first.getBoundingClientRect().width+24):300;list.scrollBy({left:direction*distance,behavior:'smooth'});};
 return <div className={s.page}>
  <section className={s.hero} aria-label={'Artwork: '+art.title}>
   <div className={s.galleryWall}>
    <div className={s.artworkPlacement}><ArtworkFrame art={art} finish={finish} onMove={zoomMove} onLeave={()=>setZoom(null)} onEnter={()=>setZoom({x:50,y:50})} zoomPoint={zoom}/></div>
    {zoom&&source(art)&&<div className={s.zoomPanel} aria-hidden="true"><span className={s.zoomLabel}>⊕ HOVER ZOOM · 2.5×</span><div className={s.zoomDetail} style={{backgroundImage:`url("${source(art)}")`,backgroundPosition:`${zoom.x}% ${zoom.y}%`}}/></div>}
    <span className={s.wallLabel}>STUDIO SERAAI · COLLECTOR'S VIEW</span>
   </div>
   <div className={s.info}>
    <Link href="/collections" className={s.back}>← BACK TO COLLECTION</Link>
    <h1>{art.title}</h1>
    {art.artist&&<Link className={s.artist} href={artistHref(art.artist)}>{art.artist} <span aria-hidden="true">↗</span></Link>}
    <dl className={s.attributes}>{attributes.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    {!art.photos?.length&&<p className={s.description}>A photograph of this artwork is being prepared. Contact the gallery to enquire about it.</p>}{art.description&&<p className={s.description}>{art.description}</p>}
    <div className={s.finishSection}><p className={s.kicker}>FRAME FINISH</p><div className={s.finishes} role="group" aria-label="Choose frame finish">
     {finishes.map(v=><button type="button" className={s.finishOption} key={v} aria-pressed={finish===v} onClick={()=>setFinish(v)}><span className={s.finishSwatch} data-finish={v}><i/></span><span>{v==='wood'?'Wood':v[0].toUpperCase()+v.slice(1)}</span></button>)}
    </div><p className={s.finishDisclaimer}>Frame finishes are illustrative previews.</p></div>
    <div className={s.actions}>
      {whatsapp&&<a href={whatsapp} className={s.inquire} target="_blank" rel="noopener noreferrer">ASK PRICE &amp; AVAILABILITY ON WHATSAPP <span aria-hidden="true">↗</span></a>}
      <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8}}>
       <Link href={'/contact?artwork='+art.id+'#contact-form'} className={whatsapp?s.visualize:s.inquire}>ENQUIRY FORM <span aria-hidden="true">→</span></Link>
       <a href={email} className={s.visualize}>EMAIL GALLERY <span aria-hidden="true">↗</span></a>
      </div>
      <div className={s.exclusiveExperience}>
       <p className={s.kicker}>EXCLUSIVE GALLERY EXPERIENCE</p>
       <h2>See Art in Your Space.</h2>
       <p>Discover how this artwork could look in your home with a personalized, in-gallery Art Visualizer experience.</p>
       <Link className={s.visualize} href={'/contact?artwork='+art.id+'&viewing=1'}>EXPERIENCE OUR ART VISUALIZER · BOOK A PRIVATE VIEWING <span aria-hidden="true">↗</span></Link>
      </div>
     </div>
   </div>
  </section>
  {related.length>0&&<section className={s.related} aria-labelledby="related-title">
   <div className={s.relatedIntro}><div><p className={s.kicker}>CONTINUE EXPLORING</p><h2 id="related-title">Some other Artworks that may incite you!</h2></div><div className={s.railControls}><button onClick={()=>move(-1)} aria-label="Previous artworks"><ArrowLeft size={18}/></button><button onClick={()=>move(1)} aria-label="Next artworks"><ArrowRight size={18}/></button></div></div>
   <div className={s.rail} ref={rail}>{related.map(item=><Link className={s.relatedItem} href={'/artworks/'+item.id} key={item.id}><div className={s.relatedArt}><div className={s.relatedFrame} data-finish={finish}><img src={source(item)} alt={[item.title,item.artist&&'by '+item.artist,item.medium].filter(Boolean).join(' – ')} loading="lazy"/></div></div><div className={s.relatedCaption}><strong>{item.title}</strong><span>{item.artist||'Studio Seraai'} · {item.medium||'Artwork'}</span></div></Link>)}</div>
  </section>}
 </div>;
}
