import Link from 'next/link';
import s from './ExhibitionArchive.module.css';

const shows=[
 {id:'naqvi',date:'25 NOVEMBER 2026',title:<>The Symphony <em>of Hues</em></>,subtitle:'S. M. NAQVI · SOLO EXHIBITION',href:'/events/sm-naqvi-november-2026',image:'/gallery/symphony-of-hues-exhibition.png',position:'center 48%'},
 {id:'safar',date:'05–09 SEPTEMBER 2026',title:<>Safar-e-<em>Khayal</em></>,subtitle:'IRFAN AHMED · SOLO EXHIBITION',href:'/events/safar-e-khayal-2026',image:'/gallery/studio-seraai-event-safar-e-khayal.webp',position:'center 37%'},
 {id:'ode',date:'AUGUST 2026',title:<>An Ode <em>to the Masters</em></>,subtitle:'STUDIO SERAAI · GROUP EXHIBITION',href:'/events/an-ode-to-the-masters-2026',image:'/gallery/an-ode-to-the-masters.webp',position:'center 48%'}
];
export default function ExhibitionArchive(){
 return <section className={s.section} id="exhibitions" aria-labelledby="exhibitions-archive-title">
  <div className={s.heading}>
   <h2 id="exhibitions-archive-title" className={s.kicker}>Previous Exhibitions</h2>
   <span className={s.rule} aria-hidden="true"/>
   <Link href="/events?period=past#exhibitions-list" className={s.all}>View All Exhibitions <span aria-hidden="true">→</span></Link>
  </div>
  <div className={s.cards}>
   {shows.map(show=><Link key={show.id} className={s.card} href={show.href}>
    <img className={s.cover} src={show.image} alt="" style={{objectPosition:show.position}} loading="lazy" decoding="async"/>
    <div className={s.overlay}>
     <span className={s.date}>{show.date}</span>
     <h3>{show.title}</h3>
     <span className={s.subtitle}>{show.subtitle}</span>
     <span className={s.view}>View Exhibition <span aria-hidden="true">→</span></span>
    </div>
   </Link>)}
  </div>
 </section>
}
