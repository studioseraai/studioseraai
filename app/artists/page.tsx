import Shell from '../gallery-components/shell';
import {ConnectionNotice} from '../gallery-components/views';
import {getGallery} from '../../lib/gallery/server';
import ArtistExperience from './ArtistExperience';
export const metadata={title:'Discover Pakistani Artists – Studio Seraai',description:'Explore established and emerging Pakistani artists and their original artworks at Studio Seraai, Karachi.',alternates:{canonical:'/artists'}};
export const dynamic='force-dynamic';
export default async function Page(){
 const data=await getGallery();
 const grouped=new Map<string,typeof data.artworks>();
 for(const work of data.artworks){const name=work.artist?.trim();if(!name||name.replace(/\s+/g,' ').toLowerCase()==='zulfiqar ali')continue;grouped.set(name,[...(grouped.get(name)||[]),work]);}
 const artists=[...grouped].map(([name,works])=>{const profile=data.artistProfiles?.find(item=>item.name.trim().toLocaleLowerCase()===name.trim().toLocaleLowerCase());return {name,works,photoId:profile?.photoId};}).sort((a,b)=>a.name.localeCompare(b.name));
 return <Shell><ConnectionNotice data={data}/><ArtistExperience artists={artists}/></Shell>;
}
