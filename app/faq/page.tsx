import {faqSchema} from '../../lib/gallery/seo';
import JsonLd from '../gallery-components/JsonLd';
import {pageMetadata} from '../../lib/gallery/seo';
import Link from 'next/link';
import {getFaqs} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';
import Shell from '../gallery-components/shell';
import {ArrowUpRight} from 'lucide-react';
import styles from './FAQPage.module.css';

export const metadata=pageMetadata("/faq","Art Collecting FAQs | Studio Seraai Karachi","Find answers about original art, purchasing artworks, private viewings, art visualization, artist submissions and artwork care at Studio Seraai.");

export default async function FAQPage(){const items=await getFaqs();const grouped=new Map<string,[string,string][]>();for(const item of items){const group=grouped.get(item.group)||[];group.push([item.question,item.answer]);grouped.set(item.group,group);}const groups=[...grouped].map(([title,items])=>({title,items}));return <Shell>{items.length>0&&<JsonLd data={faqSchema(items)}/> }
 <section className={styles.hero} aria-labelledby="faq-title">
  <div className={styles.titleRow}><h1 id="faq-title">Questions, <em>answered.</em></h1></div>
 </section>
 <section className={styles.content} aria-label="Frequently asked questions">
  {[groups.slice(0,1),groups.slice(1)].map((column,columnIndex)=><div className={styles.column} key={columnIndex}>
  {column.map(group=>{const groupIndex=groups.indexOf(group);return <section className={styles.group} key={group.title} aria-labelledby={'faq-group-'+groupIndex}>
   <div className={styles.groupHeading}><span>0{groupIndex+1}</span><h2 id={'faq-group-'+groupIndex}>{group.title}</h2><i aria-hidden="true"/></div>
   <div className={styles.questions}>{group.items.map(([question,answer],index)=><details className={styles.item} key={question}>
    <summary><span className={styles.number}>{String(groups.slice(0,groupIndex).reduce((n,g)=>n+g.items.length,0)+index+1).padStart(2,'0')}</span><span className={styles.question}>{question}</span><span className={styles.toggle} aria-hidden="true"/></summary>
    <p className={styles.answer}>{answer}</p>
   </details>)}</div>
  </section>;})}
  </div>)}
 </section>
 <section className={styles.contact}><p>STILL CURIOUS?</p><h2>Let’s talk about art.</h2><Link href="/contact">CONTACT THE GALLERY <ArrowUpRight size={16} aria-hidden="true"/></Link></section>
 </Shell>;}
