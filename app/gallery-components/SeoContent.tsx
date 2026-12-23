import Link from 'next/link';
import {safeJson,breadcrumb} from '../../lib/gallery/seo';
export function JsonLd({data}:{data:unknown}){return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJson(data)}}/>;}
export function Breadcrumbs({items}:{items:{name:string;path:string}[]}){
 return <><JsonLd data={breadcrumb(items)}/><nav className="sg-crumbs" aria-label="Breadcrumb"><Link href="/">Home</Link>{items.map((item,i)=><span key={item.path}><span aria-hidden="true"> / </span>{i===items.length-1?<span aria-current="page">{item.name}</span>:<Link href={item.path}>{item.name}</Link>}</span>)}</nav></>;
}
export function Discovery({title,description,links}:{title:string;description:string;links:{name:string;href:string}[]}){
 return <section className="sg-discovery" aria-label={title}><h2>{title}</h2><p>{description}</p><div className="sg-discovery-links">{links.map(link=><Link key={link.href} href={link.href}>{link.name} <span aria-hidden="true">↗</span></Link>)}</div></section>;
}
