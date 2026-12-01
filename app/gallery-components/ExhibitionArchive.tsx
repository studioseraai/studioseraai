import Link from 'next/link';
import Image from 'next/image';
import s from './ExhibitionArchive.module.css';

const shows=[
 {id:'safar',title:'Safar-e-Khayal',href:'/events/safar-e-khayal-2026',image:'/gallery/studio-seraai-event-safar-e-khayal.webp',position:'center 37%',featured:false},
 {id:'ode',title:'An Ode to the Masters',href:'/events/an-ode-to-the-masters-2026',image:'/gallery/an-ode-to-the-masters.webp',position:'center 48%',featured:true},
 {id:'naqvi',title:'Symphony of Hues',href:'/events/sm-naqvi-november-2026',image:'/gallery/symphony-of-hues-exhibition.png',position:'center 48%',featured:false}
];
export default function ExhibitionArchive(){
 return <section className={s.section} id="exhibitions" aria-labelledby="exhibitions-archive-title">
  <div className={s.heading}>
   <h2 id="exhibitions-archive-title" className={s.kicker}>Exhibitions</h2>
  </div>
  <div className={s.cards}>
   {shows.map(show=><Link key={show.id} className={s.card} data-featured={show.featured} href={show.href} aria-label={'View exhibition: '+show.title} title={'View '+show.title}>
    <div className={s.photo}>
     <Image className={s.cover} src={show.image} alt="" fill sizes={show.featured?'(max-width: 680px) 90vw, (max-width: 1000px) 40vw, min(40vw, 690px)':'(max-width: 680px) 90vw, min(25vw, 430px)'} style={{objectPosition:show.position}} loading="lazy"/>
    </div>
    <div className={s.caption}>
     <h3>{show.title}</h3>
     {show.featured?<span className={s.year}>2026</span>:<span className={s.smallRule} aria-hidden="true"/>}
    </div>
   </Link>)}
  </div>
  <div className={s.bottom}>
   <Link href="/events" className={s.all}>View All Exhibitions <span aria-hidden="true">→</span></Link>
  </div>
 </section>
}
