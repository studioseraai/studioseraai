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
const instagramPosts:Record<string,string[]>={"safar-e-khayal-2026":["https://www.instagram.com/p/Dc-nQroDay2/","https://www.instagram.com/p/Dc-nx_mjfl6/","https://www.instagram.com/p/Dc-n5gyjclX/","https://www.instagram.com/p/Dc-n_qcjUAv/","https://www.instagram.com/p/Dc-oJw8DQ0J/","https://www.instagram.com/p/Dc-oUHnDSaE/","https://www.instagram.com/p/Dc-otHYjRwg/","https://www.instagram.com/p/Dc-o9KEDeLJ/","https://www.instagram.com/p/Dc-qil7DQtq/"],"an-ode-to-the-masters-2026":["https://www.instagram.com/p/DbweQRRDBwL/","https://www.instagram.com/p/DbwfTCbDJ_G/","https://www.instagram.com/p/DbwfasVjOCL/","https://www.instagram.com/p/DcTLSxtOaZb/","https://www.instagram.com/p/DcTM0blOB9t/","https://www.instagram.com/p/DcTNyS-uYxy/","https://www.instagram.com/p/DcTOXXFurSu/","https://www.instagram.com/p/DcTNYIqOkLI/","https://www.instagram.com/p/DbsXn8BjTwh/"],"sm-naqvi-november-2026":["https://www.instagram.com/p/DgFmDwTNaKS/","https://www.instagram.com/p/DgFm_n4DfXh/","https://www.instagram.com/p/DgIK6kPt0iS/","https://www.instagram.com/p/DgNC46pDSVE/","https://www.instagram.com/p/DgNDo36tmS8/","https://www.instagram.com/p/DgNPr7xjQkc/","https://www.instagram.com/p/DgXgnxot6GS/","https://www.instagram.com/p/DgXhuypDUdy/"]};
type ArchivePhoto={src:string;alt:string};
const archiveLayouts:Record<string,{cover:ArchivePhoto;artist:string;date:string;photos:ArchivePhoto[]}>={
 'sm-naqvi-november-2026':{
  cover:{src:'/gallery/symphony-of-hues-exhibition.png',alt:'Ribbon-cutting ceremony at The Symphony of Hues exhibition'},
  artist:'S. M. Naqvi — Solo Exhibition',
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
  date:'05 — 09 September 2026',
  photos:[]
 }
};
function ExhibitionArchiveDetail({event,archive,published}:{event:GalleryEvent;archive:(typeof archiveLayouts)[string];published:ExhibitionContent|null}){
 const photos=published?published.photos.map((p,i)=>({src:p.url,alt:event.title+' — exhibition photograph '+(i+1)})):archive.photos;
 const instagram=published?.instagram??instagramPosts[event.id]??[];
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
 if(archive)return <Shell><ExhibitionArchiveDetail event={e} archive={archive} published={published}/></Shell>;
 return <Shell><Intro label={e.category} title={e.title}/><section className="sg-light"><div className="sg-prose"><p className="sg-kicker">{new Date(e.starts_at).toLocaleDateString('en-GB',{dateStyle:'full',timeZone:'Asia/Karachi'})} · PKT</p><h2>{e.venue}</h2><p style={{whiteSpace:'pre-line'}}>{e.description}</p>{exhibitionVideos[e.id]&&<div style={{margin:"24px 0"}}><a className="sg-button" href={exhibitionVideos[e.id]} target="_blank" rel="noopener noreferrer">WATCH EXHIBITION VIDEO ON YOUTUBE ↗</a></div>}{!exhibitionVideos[e.id]&&<Link className="sg-button" href="/contact">INQUIRE ABOUT THIS EVENT ↗</Link>}</div></section></Shell>;
}
