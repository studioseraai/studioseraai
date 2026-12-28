import Link from 'next/link';
import Shell from '../../gallery-components/shell';
import {Breadcrumbs} from '../../gallery-components/SeoContent';
import {getGallery} from '../../../lib/gallery/server';
import {artistSlug,pathFor} from '../../../lib/gallery/seo';
import {seoMetadata} from '../../../lib/gallery/seo-server';
import type {Artwork} from '../../../lib/gallery/types';

export const dynamic='force-dynamic';
export const metadata=seoMetadata('/collections/catalogue','Artwork Catalogue by Artist | Studio Seraai Karachi','Browse Studio Seraai’s published artwork catalogue by artist and title. Find original Pakistani paintings, calligraphy and artwork details at our Karachi gallery.');

export default async function CataloguePage(){
 const data=await getGallery();
 if(data.unavailable)throw Error('Public gallery catalogue unavailable');
 const groups=new Map<string,Artwork[]>();
 for(const art of data.artworks){
  const name=art.artist?.trim()||'Artist not recorded';
  const works=groups.get(name)||[];
  works.push(art);groups.set(name,works);
 }
 const sorted=[...groups].sort(([a],[b])=>a.localeCompare(b,'en'));
 return <Shell><section className="sg-light"><div className="sg-prose">
  <Breadcrumbs items={[{name:'Artworks',path:'/collections'},{name:'Catalogue by artist',path:'/collections/catalogue'}]}/>
  <p className="sg-kicker">The collection · Karachi</p>
  <h1>Artwork catalogue by artist</h1>
  <p>Browse every published artwork alphabetically by artist and title. Select a work to see its recorded medium, size, imagery and inquiry options. For a visual experience, return to the <Link href="/collections">artwork gallery</Link>.</p>
  <p>{data.artworks.length} published {data.artworks.length===1?'artwork':'artworks'} · {sorted.length} artist groups</p>
  <nav aria-label="Jump to artist" style={{display:'flex',flexWrap:'wrap',gap:'0.6rem 1rem',margin:'1.5rem 0 2rem'}}>
   {sorted.map(([name])=><a key={name} href={'#artist-'+artistSlug(name)}>{name}</a>)}
  </nav>
  {sorted.map(([name,works])=><section key={name} id={'artist-'+artistSlug(name)} style={{scrollMarginTop:'7rem',paddingTop:'1rem',borderTop:'1px solid currentColor'}}>
   <h2>{name}</h2><p>{works.length} {works.length===1?'work':'works'}</p>
   <ul style={{listStyle:'none',padding:0,display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,16rem),1fr))',gap:'0.6rem 1.5rem'}}>
    {[...works].sort((a,b)=>(a.title||'').localeCompare(b.title||'','en')||a.id-b.id).map(art=><li key={art.id}><Link prefetch={false} href={pathFor('artworks',art.id)}>{art.title||'Untitled artwork'}</Link>{art.medium&&<small style={{display:'block'}}>{art.medium}</small>}</li>)}
   </ul>
  </section>)}
  <p><Link href="/contact">Contact the gallery about an artwork or private viewing</Link>.</p>
 </div></section></Shell>;
}
