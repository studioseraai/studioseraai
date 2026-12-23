import Shell from '../gallery-components/shell';
import {ConnectionNotice} from '../gallery-components/views';
import {getGallery} from '../../lib/gallery/server';
import {keywordPageMetadata} from '../../lib/gallery/seo-server';
import {collectionSchema,pathFor} from '../../lib/gallery/seo';
import {Discovery,JsonLd} from '../gallery-components/SeoContent';
import ArtistExperience from './ArtistExperience';
export const generateMetadata=()=>keywordPageMetadata('/artists');
export const dynamic='force-dynamic';
export default async function Page(){
 const data=await getGallery();
 const grouped=new Map<string,typeof data.artworks>();
 for(const work of data.artworks){const name=work.artist?.trim();if(!name||name.replace(/\s+/g,' ').toLowerCase()==='zulfiqar ali')continue;grouped.set(name,[...(grouped.get(name)||[]),work]);}
 const artists=[...grouped].map(([name,works])=>{const profile=data.artistProfiles?.find(item=>item.name.trim().toLocaleLowerCase()===name.trim().toLocaleLowerCase());return {name,works,photoId:profile?.photoId};}).sort((a,b)=>a.name.localeCompare(b.name));
 return <Shell><ConnectionNotice data={data}/><JsonLd data={collectionSchema("Artists","/artists",artists.map(a=>({name:a.name,path:pathFor("artists",a.name)})))}/><ArtistExperience artists={artists}/><Discovery title="Discover artists and their work" description="Browse artists in the Studio Seraai collection and open their individual artwork pages to explore their recorded mediums, styles and dimensions." links={[{name:"Explore artworks",href:"/collections"},{name:"Exhibitions",href:"/events"},{name:"Artist submissions",href:"/faq"}]}/></Shell>;
}
