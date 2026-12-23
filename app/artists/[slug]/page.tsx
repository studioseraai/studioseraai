import {notFound} from 'next/navigation';
import Link from 'next/link';
import Shell from '../../gallery-components/shell';
import {Breadcrumbs,JsonLd} from '../../gallery-components/SeoContent';
import {getGallery} from '../../../lib/gallery/server';
import {artistWorks,artistNames,pathFor,artworkImage,collectionSchema} from '../../../lib/gallery/seo';
import {seoMetadata,missingMetadata} from '../../../lib/gallery/seo-server';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
async function lookup(slug:string){const data=await getGallery();if(data.unavailable)throw Error('Gallery unavailable');if(!artistNames(data.artworks).includes(slug))return null;const works=artistWorks(data.artworks,slug);return {works,profile:data.artistProfiles?.find(p=>p.name.trim().toLowerCase()===slug.toLowerCase())};}
export async function generateMetadata({params}:Props){const {slug}=await params;const result=await lookup(slug);if(!result)return missingMetadata('Artist not found');const first=result.works.map(artworkImage).find(Boolean);return seoMetadata(pathFor('artists',slug),slug+' – Artworks & Paintings | Studio Seraai','Explore '+slug+'’s published artworks at Studio Seraai in Karachi. View recorded mediums, artwork details and inquire about pieces in the gallery collection.',{image:result.profile?.photoId?'/api/gallery/image/'+encodeURIComponent(result.profile.photoId):first});}
export default async function Page({params}:Props){const {slug}=await params;const result=await lookup(slug);if(!result)notFound();const {works}=result;return <Shell><div className="sg-topic">
 <Breadcrumbs items={[{name:'Artists',path:'/artists'},{name:slug,path:pathFor('artists',slug)}]}/>
 <h1>{slug}</h1><p className="sg-topic-intro">Explore {slug}’s published artworks at Studio Seraai. Select a piece to discover its recorded medium, style, surface and dimensions, and inquire about availability or a private viewing.</p><p>{works.length} published {works.length===1?'artwork':'artworks'}</p>
 <JsonLd data={collectionSchema(slug+' – Artworks',pathFor('artists',slug),works.map(a=>({name:a.title,path:pathFor('artworks',a.id)})))}/>
 <div className="sg-topic-grid">{works.map(a=><Link key={a.id} href={pathFor('artworks',a.id)}>{artworkImage(a)?<img src={artworkImage(a)} alt={[a.title,a.artist,a.medium].filter(Boolean).join(' — ')} loading="lazy"/>:<div className="sg-topic-image-placeholder">Photograph coming soon</div>}<strong>{a.title}</strong><small>{[a.medium,a.surface].filter(Boolean).join(' · ')}</small></Link>)}</div>
 <Link className="sg-button" href={'/collections?artist='+encodeURIComponent(slug)}>Browse and filter these artworks</Link>
 </div></Shell>;}
