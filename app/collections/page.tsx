import Shell from '../gallery-components/shell';
import {ConnectionNotice} from '../gallery-components/views';
import LivingCollage from '../gallery-components/LivingCollage';
import {getGallery} from '../../lib/gallery/server';
export const metadata={"title":"Buy Original Pakistani Art & Paintings – Studio Seraai","description":"Explore original Pakistani paintings, contemporary art, calligraphy and fine art at Studio Seraai in Karachi.","alternates":{"canonical":"/collections"}};
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{q?:string;artist?:string}>}){
 const [data,q]=await Promise.all([getGallery(),searchParams]);
 const normalize=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]/g,'');
 const artist=q.artist?(data.artworks.find(work=>work.artist===q.artist)?.artist||data.artworks.find(work=>normalize(work.artist||'')===normalize(q.artist!))?.artist||q.artist):undefined;
 return <Shell><ConnectionNotice data={data}/><LivingCollage artworks={data.artworks} initialQuery={q.q} initialArtist={artist} shuffleSeed={Math.floor(Math.random()*4294967296)}/></Shell>;
}
