import Link from 'next/link';
import Shell from '../gallery-components/shell';
import type {CmsArticle} from '../../lib/gallery/cms';
import {JsonLd} from '../gallery-components/SeoContent';
import {articleSchema,breadcrumb,pathFor} from '../../lib/gallery/seo';
import s from './the-art-of-deception/Deception.module.css';
export default function CmsArticleView({article}:{article:CmsArticle}){
 const blocks=article.body.split(/\n\s*\n/).filter(Boolean);
 return <Shell><JsonLd data={articleSchema(article)}/><JsonLd data={breadcrumb([{name:'Journal',path:'/journal'},{name:article.title,path:pathFor('journal',article.id)}])}/><article className={s.page}>
 <div className={s.hero} style={article.cover?undefined:{background:'#2b2927'}}>{article.cover&&<img className={s.heroImage} src={article.cover} alt="" fetchPriority="high"/>}<div className={s.heroShade}/><div className={s.heroContent}><Link className={s.backLink} href="/journal">← BACK TO JOURNAL</Link><p className={s.heroKicker}>STUDIO SERAAI JOURNAL / {article.category.toUpperCase()}</p><h1>{article.title}</h1><p className={s.heroSubtitle}>{article.summary}</p></div></div>
 <div className={s.readingArea}><div className={s.body} style={{maxWidth:850,margin:'0 auto',overflowWrap:'anywhere'}}>{blocks.map((block,i)=>block.startsWith('## ')?<h2 key={i} style={{fontSize:'clamp(25px,3vw,38px)',margin:'32px 0 18px'}}>{block.slice(3)}</h2>:<p key={i} style={{whiteSpace:'pre-wrap',margin:'0 0 18px'}}>{block}</p>)}<div className={s.signature}><p>— Studio Seraai Journal</p><span>A Gallery Where Walls Breathe Art.</span></div><div className={s.bottomNav}><Link href="/journal">← MORE FROM THE JOURNAL</Link><Link href="/collections">EXPLORE OUR COLLECTION →</Link><Link href="/events">VIEW EXHIBITIONS →</Link><Link href="/contact">ARRANGE A GALLERY VISIT →</Link></div></div></div>
 </article></Shell>;
}
