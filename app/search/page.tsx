import {artistHref} from '../../lib/gallery/seo';
import Link from 'next/link';
import {ArrowUpRight,Search} from 'lucide-react';
import Shell from '../gallery-components/shell';
import {getGallery} from '../../lib/gallery/server';
import {getExhibitionEvents} from '../../lib/gallery/exhibition-content';
import {exhibitionLineup} from '../gallery-components/exhibitionLineup';
import {getSearchKeywords} from '../../lib/gallery/search-keywords';
import {artworkMatches,exactKeyword,isBroadCollectionKeyword,keywordDestination,matchKeywords,normalizeSearch,searchPages,textMatches} from '../../lib/gallery/search';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Search – Studio Seraai',robots:{index:false,follow:true}};
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string|string[]}>}){
 const params=await searchParams;
 const q=(typeof params.q==='string'?params.q:'').trim().slice(0,200);
 const [keywordData,data,liveEvents]=await Promise.all([getSearchKeywords(),getGallery(),getExhibitionEvents()]);
 const {keywords}=keywordData;
 const matches=matchKeywords(q,keywords);
 const exact=exactKeyword(q,keywords);
 const normalized=normalizeSearch(q);
 const compact=(v:string)=>normalizeSearch(v).replace(/ /g,'');
 const specific=(name:string)=>!!name&&(textMatches(q,name)||(compact(name).length>5&&compact(normalized).includes(compact(name))));
 const artists=normalized?[...new Set(data.artworks.map(a=>a.artist).filter(Boolean))].filter(name=>specific(name)).sort().slice(0,12):[];
 const events=normalized?exhibitionLineup(liveEvents??data.events).filter(e=>specific(e.title)||textMatches(q,[e.title,e.description,e.venue,e.category].join(' '))||compact(e.title.replace(/^The /i,'')).length>6&&compact(q).includes(compact(e.title.replace(/^The /i,'')))).slice(0,8):[];
 const broad=isBroadCollectionKeyword(q,keywords);
 const artworkResults=normalized&&!broad?data.artworks.filter(a=>artworkMatches(a,q,exact?[exact]:[])):[];
 return <Shell><section className="sg-site-search">
  <h1>Search Studio Seraai</h1><form action="/search" className="sg-site-search-form"><label htmlFor="site-search-query" className="sg-search-sr">Search Studio Seraai</label><Search size={22} aria-hidden="true"/><input id="site-search-query" name="q" type="search" defaultValue={q} placeholder="Search artworks, artists, exhibitions…" maxLength={200} required/><button type="submit">Search</button></form>
  {normalized?<><p className="sg-search-query">Results for “{q}”</p>
   {keywordData.unavailable&&<p role="status">Keyword suggestions are temporarily unavailable. You can still search the public collection.</p>}
   {matches.length>0&&<div className="sg-search-section"><h2>{exact?'Recommended pages':'Related searches'}</h2><div className="sg-search-links">{matches.slice(0,8).map(k=><Link key={k.keyword} href={keywordDestination(k)}><span><strong>{k.keyword}</strong><small>{searchPages[k.target_page]}</small></span><ArrowUpRight size={18}/></Link>)}</div></div>}
   {artists.length>0&&<div className="sg-search-section"><h2>Artists</h2><div className="sg-search-links">{artists.map(name=><Link key={name} href={artistHref(name)}><span>{name}</span><ArrowUpRight size={18}/></Link>)}</div></div>}
   {events.length>0&&<div className="sg-search-section"><h2>Exhibitions</h2><div className="sg-search-links">{events.map(e=><Link key={e.id} href={'/events/'+encodeURIComponent(e.id)}><span>{e.title}</span><ArrowUpRight size={18}/></Link>)}</div></div>}
   {artworkResults.length>0&&<div className="sg-search-section"><h2>Artworks ({artworkResults.length})</h2><div className="sg-search-artworks">{artworkResults.slice(0,12).map(a=><Link key={a.id} href={'/artworks/'+a.id}>{a.photos?.[0]?.id&&<img src={'/api/gallery/image/'+a.photos[0].id} alt="" loading="lazy"/>}<strong>{a.title}</strong><small>{a.artist} {a.medium?'· '+a.medium:''}</small></Link>)}</div><Link className="sg-button" href={'/collections?q='+encodeURIComponent(q)}>View all matching artworks</Link></div>}
   {!matches.length&&!artists.length&&!events.length&&!artworkResults.length&&<p>No matches found. Try an artist name, medium, style or exhibition title.</p>}
   {data.unavailable&&<p role="status">The artwork catalog is temporarily unavailable.</p>}
  </>:<p>Enter a search term to explore the collection.</p>}
 </section></Shell>;
}
