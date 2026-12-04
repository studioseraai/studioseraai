import Link from 'next/link';
import type {CmsArticle} from '../../lib/gallery/cms';
import s from './Journal.module.css';
export default function JournalIndex({articles}:{articles:CmsArticle[]}){
 const [featured,...others]=articles;
 return <main className={s.page}><div className={s.waveLeft} aria-hidden="true"/><div className={s.waveRight} aria-hidden="true"/><div className={s.inner}><div className={s.heading}><p className={s.eyebrow}>THE JOURNAL</p><h1>Thoughts on Art</h1><p className={s.tagline}>Stories, reflections and insights from the world of Studio Seraai.</p></div>
 {featured?<section className={s.featured} aria-labelledby="journal-featured-title"><Link href={'/journal/'+featured.id} className={s.featureImage} aria-label={'Read '+featured.title}>{featured.cover&&<img src={featured.cover} alt="" fetchPriority="high"/>}</Link><div className={s.featureText}><p className={s.kicker}>{featured.category.toUpperCase()} <span aria-hidden="true"/></p><h2 id="journal-featured-title"><Link href={'/journal/'+featured.id}>{featured.title}</Link></h2><p className={s.summary}>{featured.summary}</p><Link className={s.featurePreview} href={'/journal/'+featured.id}>READ THE FEATURE ↗</Link></div></section>:<div className={s.empty}><p>New journal stories are coming soon.</p></div>}
 {others.length>0&&<div className={s.cards}>{others.map(a=><article className={s.card} key={a.id}><Link href={'/journal/'+a.id}><div className={s.cardImage}>{a.cover&&<img src={a.cover} alt="" loading="lazy" decoding="async"/>}</div><div className={s.cardText}><p className={s.cardCategory}>{a.category.toUpperCase()}</p><h2>{a.title}</h2><p className={s.summary}>{a.summary}</p><p className={s.cardPreview}>READ ARTICLE ↗</p></div></Link></article>)}</div>}
 </div></main>;
}
