import Link from 'next/link';
import Image from 'next/image';
import {getExhibitionContent,getExhibitionEvents,canOptimizeExhibitionImage} from '../../lib/gallery/exhibition-content';
import {eventStatus,orderExhibitions,LIFE_UNFRAMED_ID} from '../../lib/gallery/event-status';
import type {GalleryEvent} from '../../lib/gallery/types';
import {exhibitionLineup} from './exhibitionLineup';
import s from './ExhibitionArchive.module.css';

const covers:Record<string,{image:string;date:string;position:string}>={
 'safar-e-khayal-2026':{date:'September 2026',image:'/gallery/studio-seraai-event-safar-e-khayal.webp',position:'center 37%'},
 'an-ode-to-the-masters-2026':{date:'August 2026',image:'/gallery/an-ode-to-the-masters.webp',position:'center 48%'},
 'sm-naqvi-november-2026':{date:'November 2026',image:'/gallery/symphony-of-hues-exhibition.png',position:'center 48%'},
 [LIFE_UNFRAMED_ID]:{date:'21–27 December 2026',image:'',position:'center 48%'}
};
export default async function ExhibitionArchive({events}:{events:GalleryEvent[]}){
 const live=await getExhibitionEvents();
 const now=Date.now();
 const latest=orderExhibitions(exhibitionLineup(live??events),now).slice(0,3);
 const shows=latest.length===3?[latest[1],latest[0],latest[2]]:latest;
 const photos=await Promise.all(shows.map(async e=>[e.id,covers[e.id]?(await getExhibitionContent(e.id,'cover'))?.coverUrl:null] as const));
 const liveCovers=new Map(photos);
 return <section className={s.section} id="exhibitions" aria-labelledby="exhibitions-archive-title">
  <div className={s.heading}><h2 id="exhibitions-archive-title" className={s.kicker}>Exhibitions</h2></div>
  <div className={s.cards}>
   {shows.map(show=>{
    const featured=show.id===latest[0].id;
    const cover=covers[show.id],src=liveCovers.get(show.id)||cover?.image;
    const status=eventStatus(show,now);
    const date=cover?.date||new Date(show.starts_at).toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Karachi'});
    return <Link key={show.id} className={s.card} data-featured={featured} href={'/events/'+encodeURIComponent(show.id)} aria-label={'View exhibition: '+show.title} prefetch={false}>
     <div className={s.photo}>{src?<Image className={s.cover} src={src} alt={show.title+' exhibition cover'} fill sizes={featured?'(max-width: 680px) 90vw, (max-width: 1000px) 40vw, min(40vw, 690px)':'(max-width: 680px) 90vw, min(25vw, 430px)'} style={{objectPosition:cover?.position||'center'}} loading="lazy" unoptimized={!canOptimizeExhibitionImage(src)}/>:<div className={s.emptyCover}>Studio Seraai<br/>{show.title}</div>}</div>
     <div className={s.caption}>{status!=='past'&&<span className={s.status}>{status==='current'?'ON VIEW':'UPCOMING'}</span>}<h3>{show.title}</h3><time className={s.year} dateTime={show.starts_at}>{date}</time></div>
    </Link>;
   })}
  </div>
  <div className={s.bottom}><Link href="/events" className={s.all}>View All Exhibitions <span aria-hidden="true">→</span></Link></div>
 </section>
}
