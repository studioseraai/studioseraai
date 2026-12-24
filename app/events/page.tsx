import Link from 'next/link';
import Image from 'next/image';
import Shell from '../gallery-components/shell';
import {exhibitionLineup} from '../gallery-components/exhibitionLineup';
import {eventStatus,orderExhibitions} from '../../lib/gallery/event-status';
import {getGallery} from '../../lib/gallery/server';
import {getExhibitionContent,getExhibitionEvents,canOptimizeExhibitionImage} from '../../lib/gallery/exhibition-content';
import {keywordPageMetadata} from '../../lib/gallery/seo-server';
import {collectionSchema,pathFor} from '../../lib/gallery/seo';
import {Discovery,JsonLd} from '../gallery-components/SeoContent';
import styles from './ExhibitionsEditorial.module.css';

export const generateMetadata=()=>keywordPageMetadata('/events');
export const revalidate=60;

const covers:Record<string,{src:string;alt:string;date:string}>={
 'sm-naqvi-november-2026':{
  src:'/gallery/symphony-of-hues-exhibition.png',
  alt:'Ribbon-cutting ceremony at The Symphony of Hues exhibition',
  date:'25 NOVEMBER 2026'
 },
 'an-ode-to-the-masters-2026':{
  src:'/gallery/an-ode-to-the-masters.webp',
  alt:'Original An Ode to the Masters exhibition cover',
  date:'AUGUST 2026'
 },
 'safar-e-khayal-2026':{
  src:'/gallery/studio-seraai-event-safar-e-khayal.webp',
  alt:'Original Safar-e-Khayal exhibition cover',
  date:'05 — 09 SEPTEMBER 2026'
 },
 '98884d7c-d0ae-4584-ab9c-218daeec40a4':{
  src:'',
  alt:'Life Unframed exhibition cover',
  date:'21 — 27 DECEMBER 2026'
 }
};

export default async function Page({searchParams}:{searchParams:Promise<{period?:string}>}){
 const [liveEvents,liveCovers]=await Promise.all([getExhibitionEvents(),Promise.all(Object.keys(covers).map(async id=>[id,(await getExhibitionContent(id,'cover'))?.coverUrl] as const))]);
 const coverOverrides=new Map(liveCovers);
 const events=exhibitionLineup(liveEvents??(await getGallery()).events);
 const now=Date.now();
 const chronological=orderExhibitions(events,now);
 const past=chronological.filter(e=>eventStatus(e,now)==='past');
 const {period}=await searchParams;
 const ordered=period==='past'?past:chronological;
 return <Shell><JsonLd data={collectionSchema("Exhibitions","/events",ordered.map(e=>({name:e.title,path:pathFor("events",e.id)})))}/>
  <section className={styles.page} aria-labelledby="exhibition-page-heading">
   <div className={styles.waveLeft} aria-hidden="true"/>
   <div className={styles.waveRight} aria-hidden="true"/>
   <div className={styles.intro}>
    <h1 id="exhibition-page-heading" className={styles.eyebrow}>The <em>Exhibitions</em></h1>
   </div>
   <div className={styles.list} id="exhibitions-list">
    {ordered.map((event,i)=>{
     const status=eventStatus(event,now);
     const upcoming=status==='upcoming';
     const cover=covers[event.id];
     const date=cover?.date||new Date(event.starts_at).toLocaleDateString('en-GB',{timeZone:'Asia/Karachi',day:'2-digit',month:'short',year:'numeric'}).toUpperCase();
     const href='/events/'+encodeURIComponent(event.id);
     const src=cover?(coverOverrides.get(event.id)||cover.src):'';
     return <article key={event.id} className={styles.row} data-upcoming={upcoming}>
      <Link href={href} prefetch={false} className={styles.coverLink} aria-label={'View '+event.title}>
       {src?<Image src={src} alt={cover?.alt||event.title} width={1200} height={800} sizes="(max-width:620px) 94vw, (max-width:960px) 34vw, min(32vw,510px)" unoptimized={!canOptimizeExhibitionImage(src)} className={styles.cover} loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':'auto'}/>:<div className={styles.futureCover} aria-hidden="true"><span>STUDIO SERAAI</span><strong>{upcoming?'THE NEXT CHAPTER':'EXHIBITION ARCHIVE'}</strong></div>}
      </Link>
      <div className={styles.details}>
       <p className={styles.type}>{status==='current'?'CURRENT EXHIBITION':upcoming?'UPCOMING EXHIBITION':'PAST EXHIBITION'}</p>
       <h2><Link href={href} prefetch={false}>{event.title}</Link></h2>
       <p className={styles.date}>{date}</p>
       {upcoming&&<span className={styles.soon}>COMING SOON</span>}
      </div>
      <Link href={href} prefetch={false} className={styles.action}>View Details <span aria-hidden="true">→</span></Link>
     </article>;
    })}
    {!ordered.length&&<div className={styles.empty}><p>Exhibition announcements are being prepared.</p><Link href="/contact">Contact the gallery →</Link></div>}
   </div>
  </section>
 </Shell>;
}
