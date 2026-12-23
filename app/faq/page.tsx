import Link from 'next/link';
import {getFaqs} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';
import Shell from '../gallery-components/shell';
import {ArrowUpRight} from 'lucide-react';
import styles from './FAQPage.module.css';

export const metadata={"title":"Buying Original Art in Pakistan – Studio Seraai FAQ","description":"Answers about collecting original art, private viewings, purchases, artist submissions and artwork care.","alternates":{"canonical":"/faq"}};

export default async function FAQPage(){const items=await getFaqs();const grouped=new Map<string,[string,string][]>();for(const item of items){const group=grouped.get(item.group)||[];group.push([item.question,item.answer]);grouped.set(item.group,group);}const groups=[...grouped].map(([title,items])=>({title,items}));const schema={'@context':'https://schema.org','@type':'FAQPage',mainEntity:items.map(item=>({'@type':'Question',name:item.question,acceptedAnswer:{'@type':'Answer',text:item.answer}}))};return <Shell><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/>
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
