import Link from 'next/link';
import {notFound} from 'next/navigation';
import Shell from '../../gallery-components/shell';
import {Intro} from '../../gallery-components/views';
import {exhibitionLineup} from '../../gallery-components/exhibitionLineup';
import {getGallery} from '../../../lib/gallery/server';
import type {GalleryEvent} from '../../../lib/gallery/types';
import styles from './ExhibitionArchive.module.css';
import InstagramGallery from './InstagramGallery';
import {getExhibitionContent,type ExhibitionContent} from '../../../lib/gallery/exhibition-content';

export const dynamic='force-dynamic';
const exhibitionVideos:Record<string,string>={
 'an-ode-to-the-masters-2026':'https://youtu.be/27yBmWl3bnc?si=zziDX9Gm8YyOIiDo',
 'safar-e-khayal-2026':'https://youtu.be/4ZRPPLSi5Qw?si=GGBeNF2DbbvJq1ay'
};
type ArchivePhoto={src:string;alt:string};
const archiveLayouts:Record<string,{cover:ArchivePhoto;artist:string;collectionArtist?:string;date:string;photos:ArchivePhoto[]}>={
 'sm-naqvi-november-2026':{
  cover:{src:'/gallery/symphony-of-hues-exhibition.png',alt:'Ribbon-cutting ceremony at The Symphony of Hues exhibition'},
  artist:'S. M. Naqvi — Solo Exhibition',
  collectionArtist:'S. M. Naqvi',
  date:'25 November 2026',
  photos:[]
 },
 'an-ode-to-the-masters-2026':{
  cover:{src:'/gallery/an-ode-to-the-masters.webp',alt:'Original An Ode to the Masters exhibition cover'},
  artist:'Inaugural Group Exhibition',
  date:'August 2026',
  photos:[]
 },
 'safar-e-khayal-2026':{
  cover:{src:'/gallery/studio-seraai-event-safar-e-khayal.webp',alt:'Original Safar-e-Khayal exhibition cover'},
  artist:'Irfan Ahmed — Solo Exhibition',
  collectionArtist:'Irfan Ahmed',
  date:'05 — 09 September 2026',
  photos:[]
 }
};
function ExhibitionArchiveDetail({event,archive,published,collectionArtist}:{event:GalleryEvent;archive:(typeof archiveLayouts)[string];published:ExhibitionContent|null;collectionArtist?:string}){
 const photos=published?published.photos.map((p,i)=>({src:p.url,alt:event.title+' — exhibition photograph '+(i+1)})):archive.photos;
 const instagram=published?.instagram??[];
 const video=published?.youtube??exhibitionVideos[event.id]??'';
 const cover=published?.coverUrl||archive.cover.src;
 return <section className={styles.archive}><div className={styles.inner}>
  <Link href="/events" className={styles.back}>← All Exhibitions</Link>
  <div className={styles.header} style={{display:"block",position:"static",height:"auto",background:"transparent",padding:0,border:0}}>
   <p className={styles.kicker}>{event.category} · {archive.date}</p>
   <h1>{event.title}</h1>
   <p className={styles.artist}>{archive.artist}</p>
   <p className={styles.venue}>{event.venue}</p>
  </div>
  <figure className={styles.hero}><img src={cover} alt={archive.cover.alt} fetchPriority="high"/></figure>
  <section className={styles.section} aria-labelledby="exhibition-story">
   <p className={styles.kicker}>01 / The Exhibition</p>
   <h2 id="exhibition-story">About the exhibition.</h2>
   <p className={styles.description}>{event.description}</p>
   {archive.collectionArtist&&collectionArtist&&<Link className={styles.collectionButton} href={'/collections?artist='+encodeURIComponent(collectionArtist)}>SHOW {archive.collectionArtist.toUpperCase()}’S COLLECTION <span aria-hidden="true">→</span></Link>}
  </section>
  {photos.length>0&&<section className={styles.section} aria-labelledby="exhibition-moments">
   <p className={styles.kicker}>02 / Exhibition Moments</p>
   <h2 id="exhibition-moments">Through the Lens.</h2>
   <div className={styles.grid}>{photos.map(photo=><a className={styles.photo} key={photo.src} href={photo.src} target="_blank" rel="noopener noreferrer"><img src={photo.src} alt={photo.alt} loading="lazy" decoding="async"/></a>)}</div>
  </section>}
  {instagram.length>0&&<section className={styles.section} style={{maxWidth:'1080px'}} aria-labelledby="exhibition-instagram">
   <p className={styles.kicker}>{photos.length>0?'03 / On Instagram':'02 / Exhibition Moments'}</p>
   <h2 id="exhibition-instagram">{photos.length>0?'From our Instagram.':'Through the Lens.'}</h2>
   <InstagramGallery posts={instagram}/>
  </section>}
  {video&&<section className={styles.section} aria-labelledby="exhibition-film">
   <p className={styles.kicker}>{String(2+Number(photos.length>0)+Number(instagram.length>0)).padStart(2,'0')} / Exhibition Film</p>
   <h2 id="exhibition-film">Relive the exhibition.</h2>
   <a className={styles.film} href={video} target="_blank" rel="noopener noreferrer"><span>▶ &nbsp; Watch Exhibition Video on YouTube</span><strong aria-hidden="true">↗</strong></a>
  </section>}
 </div></section>;
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;const [data,published]=await Promise.all([getGallery(),getExhibitionContent(id)]);if(data.unavailable)throw Error('Gallery unavailable');
 const e=exhibitionLineup(data.events).find(e=>e.id===id);if(!e)notFound();
 const archive=archiveLayouts[e.id];
 if(archive){
  // Resolve the exact inventory spelling for the existing artist filter.
  const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const requested=archive.collectionArtist;
  const collectionArtist=requested?(data.artworks.find(work=>normalize(work.artist||'')===normalize(requested))?.artist||requested):undefined;
  return <Shell><ExhibitionArchiveDetail event={e} archive={archive} published={published} collectionArtist={collectionArtist}/></Shell>;
 }
 return <Shell><Intro label={e.category} title={e.title}/><section className="sg-light"><div className="sg-prose"><p className="sg-kicker">{new Date(e.starts_at).toLocaleDateString('en-GB',{dateStyle:'full',timeZone:'Asia/Karachi'})} · PKT</p><h2>{e.venue}</h2><p style={{whiteSpace:'pre-line'}}>{e.description}</p>{exhibitionVideos[e.id]&&<div style={{margin:"24px 0"}}><a className="sg-button" href={exhibitionVideos[e.id]} target="_blank" rel="noopener noreferrer">WATCH EXHIBITION VIDEO ON YOUTUBE ↗</a></div>}{!exhibitionVideos[e.id]&&<Link className="sg-button" href="/contact">INQUIRE ABOUT THIS EVENT ↗</Link>}</div></section></Shell>;
}
