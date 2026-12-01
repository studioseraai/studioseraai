import Link from 'next/link';
import s from './ExhibitionArchive.module.css';

const shows=[
 {id:'naqvi',title:'The Symphony of Hues',href:'/events/sm-naqvi-november-2026',image:'/gallery/symphony-of-hues-exhibition.png',position:'center 48%'},
 {id:'safar',title:'Safar-e-Khayal',href:'/events/safar-e-khayal-2026',image:'/gallery/studio-seraai-event-safar-e-khayal.webp',position:'center 37%'},
 {id:'ode',title:'An Ode to the Masters',href:'/events/an-ode-to-the-masters-2026',image:'/gallery/an-ode-to-the-masters.webp',position:'center 48%'}
];
export default function ExhibitionArchive(){
 return <section className={s.section} id="exhibitions" aria-labelledby="exhibitions-archive-title">
  <div className={s.heading}>
   <h2 id="exhibitions-archive-title" className={s.kicker}>EXHIBITIONS</h2>
   <span className={s.rule} aria-hidden="true"/>
   <Link href="/events" className={s.all}>View All Exhibitions <span aria-hidden="true">→</span></Link>
  </div>
  <div className={s.cards}>
   {shows.map(show=><Link key={show.id} className={s.card} href={show.href} aria-label={'View exhibition: '+show.title} title={'View '+show.title}>
    <img className={s.cover} src={show.image} alt={show.title+" exhibition cover"} style={{objectPosition:show.position}} loading="lazy" decoding="async"/>
   </Link>)}
  </div>
 </section>
}
