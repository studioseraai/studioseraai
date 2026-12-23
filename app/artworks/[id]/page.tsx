import {artworkMetadata,artworkSchema} from '../../../lib/gallery/seo';
import JsonLd from '../../gallery-components/JsonLd';
import {notFound} from 'next/navigation';
import Shell from '../../gallery-components/shell';
import CollectorsView from './CollectorsView';
import {getGallery} from '../../../lib/gallery/server';

export const dynamic='force-dynamic';

export async function generateMetadata({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 const art=data.artworks.find(a=>String(a.id)===id);
 return art?artworkMetadata(art):{title:'Artwork not found — Studio Seraai',robots:{index:false,follow:false}};
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 if(data.unavailable)throw Error('Gallery unavailable');
 const art=data.artworks.find(a=>String(a.id)===id);
 if(!art)notFound();
 const related=data.artworks.filter(a=>a.id!==art.id&&a.photos?.length).sort((a,b)=>Number(b.artist===art.artist)-Number(a.artist===art.artist)).slice(0,12);
 return <Shell><JsonLd data={artworkSchema(art)}/><CollectorsView art={art} related={related}/></Shell>;
}
