import {notFound} from 'next/navigation';
import Shell from '../../gallery-components/shell';
import CollectorsView from './CollectorsView';
import {seoMetadata,missingMetadata} from '../../../lib/gallery/seo-server';
import {artworkText,artworkImage,pathFor,visualArtworkSchema,breadcrumb} from '../../../lib/gallery/seo';
import {Discovery,JsonLd} from '../../gallery-components/SeoContent';
import {topics,topicMatches,topicPath} from '../../../lib/gallery/topics';
import {getGallery} from '../../../lib/gallery/server';

export const dynamic='force-dynamic';

export async function generateMetadata({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 const art=data.artworks.find(a=>String(a.id)===id);
 if(!art)return missingMetadata('Artwork not found');
 const title=[art.title,art.artist].filter(Boolean).join(' by ')+' | Studio Seraai';
 return seoMetadata(pathFor('artworks',id),title,artworkText(art),{image:artworkImage(art)});
}
export default async function Page({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 const data=await getGallery();
 if(data.unavailable)throw Error('Gallery unavailable');
 const art=data.artworks.find(a=>String(a.id)===id);
 if(!art)notFound();
 const related=data.artworks.filter(a=>a.id!==art.id&&a.photos?.length).sort((a,b)=>Number(b.artist===art.artist)-Number(a.artist===art.artist)).slice(0,12);
 const relatedTopics=topics.filter(t=>topicMatches(t,art));
 return <Shell><JsonLd data={visualArtworkSchema(art)}/><JsonLd data={breadcrumb([{name:'Artworks',path:'/collections'},{name:art.title,path:pathFor('artworks',id)}])}/><CollectorsView art={art} related={related}/>{relatedTopics.length>0&&<Discovery title="Explore related collections" description="Browse other original artworks in the recorded mediums and styles of this work." links={relatedTopics.map(t=>({name:t.name,href:topicPath(t)}))}/>}</Shell>;
}
