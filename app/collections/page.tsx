import Shell from '../gallery-components/shell';
import {ConnectionNotice} from '../gallery-components/views';
import LivingCollage from '../gallery-components/LivingCollage';
import {keywordPageMetadata} from '../../lib/gallery/seo-server';
import {Discovery,JsonLd} from '../gallery-components/SeoContent';
import {collectionSchema} from '../../lib/gallery/seo';
import {topics,topicPath,topicWorks} from '../../lib/gallery/topics';
import {getSearchKeywords} from '../../lib/gallery/search-keywords';
import {getGallery} from '../../lib/gallery/server';
export async function generateMetadata({searchParams}:{searchParams:Promise<{q?:string|string[];artist?:string|string[]}>}){const q=await searchParams;return keywordPageMetadata('/collections',Boolean(q.q||q.artist));}
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string|string[];artist?:string|string[]}>}){
 const [data,q,{keywords}]=await Promise.all([getGallery(),searchParams,getSearchKeywords()]);
 const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
 const query=typeof q.q==='string'?q.q.slice(0,200):'';
 const artistParam=typeof q.artist==='string'?q.artist:'';
 const artist=artistParam?(data.artworks.find(work=>work.artist===artistParam)?.artist||data.artworks.find(work=>normalize(work.artist||'')===normalize(artistParam))?.artist||artistParam):undefined;
 return <Shell><ConnectionNotice data={data}/>{!query&&!artist&&<JsonLd data={collectionSchema('Artworks','/collections',[])}/>}<LivingCollage key={JSON.stringify([query,artist])} artworks={data.artworks} keywords={keywords} initialQuery={query} initialArtist={artist} shuffleSeed={Math.floor(Math.random()*4294967296)}/><Discovery title="Original paintings and art for collectors in Karachi" description="Looking to buy original paintings in Karachi? Explore Pakistani oil and acrylic paintings, watercolours, abstract art and calligraphy from our collection. Check individual artwork details and contact the gallery about availability, dimensions or private viewings." links={[...topics.filter(t=>topicWorks(t,data.artworks).length).map(t=>({name:t.name,href:topicPath(t)})),{name:"Browse the complete artwork catalogue by artist",href:"/collections/catalogue"},{name:"Browse by artist",href:"/artists"},{name:"Art buying FAQs",href:"/faq"}]}/></Shell>;
}
