import Shell from '../gallery-components/shell';
import {ConnectionNotice} from '../gallery-components/views';
import LivingCollage from '../gallery-components/LivingCollage';
import {getSearchKeywords} from '../../lib/gallery/search-keywords';
import {getGallery} from '../../lib/gallery/server';
export const metadata={"title":"Buy Original Pakistani Art & Paintings – Studio Seraai","description":"Explore original Pakistani paintings, contemporary art, calligraphy and fine art at Studio Seraai in Karachi.","alternates":{"canonical":"/collections"}};
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string|string[];artist?:string|string[]}>}){
 const [data,q,{keywords}]=await Promise.all([getGallery(),searchParams,getSearchKeywords()]);
 const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
 const query=typeof q.q==='string'?q.q.slice(0,200):'';
 const artistParam=typeof q.artist==='string'?q.artist:'';
 const artist=artistParam?(data.artworks.find(work=>work.artist===artistParam)?.artist||data.artworks.find(work=>normalize(work.artist||'')===normalize(artistParam))?.artist||artistParam):undefined;
 return <Shell><ConnectionNotice data={data}/><LivingCollage key={JSON.stringify([query,artist])} artworks={data.artworks} keywords={keywords} initialQuery={query} initialArtist={artist} shuffleSeed={Math.floor(Math.random()*4294967296)}/></Shell>;
}
