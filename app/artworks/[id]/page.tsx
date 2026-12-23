import {notFound} from 'next/navigation';
import Shell from '../../gallery-components/shell';
import CollectorsView from './CollectorsView';
import {getGallery} from '../../../lib/gallery/server';

export const dynamic='force-dynamic';

export async function generateMetadata({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 const art=data.artworks.find(a=>String(a.id)===id);
 if(!art)return {title:'Artwork not found – Studio Seraai',robots:{index:false,follow:false}};
 const title=[art.title,art.artist].filter(Boolean).join(' by ')+' – Studio Seraai';
 const details=[art.medium,art.surface,art.style,art.size].filter(Boolean).join(', ');
 const description=`Explore ${art.title}${art.artist?' by '+art.artist:''}${details?' ('+details+')':''} at Studio Seraai, Karachi.`;
 return {title,description,alternates:{canonical:'/artworks/'+encodeURIComponent(id)},openGraph:{title,description,type:'website'}};
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 if(data.unavailable)throw Error('Gallery unavailable');
 const art=data.artworks.find(a=>String(a.id)===id);
 if(!art)notFound();
 const related=data.artworks.filter(a=>a.id!==art.id&&a.photos?.length).sort((a,b)=>Number(b.artist===art.artist)-Number(a.artist===art.artist)).slice(0,12);
 const schema={'@context':'https://schema.org','@type':'VisualArtwork',name:art.title,creator:art.artist?{'@type':'Person',name:art.artist}:undefined,artMedium:art.medium||undefined,artworkSurface:art.surface||undefined,url:'https://studioseraai.com/artworks/'+encodeURIComponent(id),image:art.photos?.[0]?.id?'https://studioseraai.com/api/gallery/image/'+encodeURIComponent(art.photos[0].id):undefined};
 return <Shell><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/><CollectorsView art={art} related={related}/></Shell>;
}
