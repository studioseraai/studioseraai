import {notFound} from 'next/navigation';
import Link from 'next/link';
import Shell from '../../../gallery-components/shell';
import {Breadcrumbs,Discovery,JsonLd} from '../../../gallery-components/SeoContent';
import {getGallery} from '../../../../lib/gallery/server';
import {topics,topicWorks,topicPath} from '../../../../lib/gallery/topics';
import {seoMetadata,missingMetadata} from '../../../../lib/gallery/seo-server';
import {artworkImage,collectionSchema,pathFor} from '../../../../lib/gallery/seo';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
async function lookup(slug:string){const topic=topics.find(t=>t.slug===slug);if(!topic)return null;const data=await getGallery();if(data.unavailable)throw Error('Gallery unavailable');const works=topicWorks(topic,data.artworks);return works.length?{topic,works,otherTopics:topics.filter(t=>t.slug!==slug&&topicWorks(t,data.artworks).length)}:null;}
export async function generateMetadata({params}:Props){const result=await lookup((await params).slug);if(!result)return missingMetadata('Collection not found');const {topic,works}=result;return seoMetadata(topicPath(topic),topic.name+' in Karachi | Studio Seraai',topic.description,{image:works.map(artworkImage).find(Boolean)});}
export default async function Page({params}:Props){const result=await lookup((await params).slug);if(!result)notFound();const {topic,works,otherTopics}=result;const selected=[...works].sort((a,b)=>Number(!!b.photos?.length)-Number(!!a.photos?.length)||Number(b.featured)-Number(a.featured)||a.id-b.id).slice(0,24);return <Shell><div className="sg-topic">
 <Breadcrumbs items={[{name:'Artworks',path:'/collections'},{name:topic.name,path:topicPath(topic)}]}/>
 <h1>{topic.name}</h1><p className="sg-topic-intro">{topic.description}</p>
 <p>{works.length} published {works.length===1?'artwork':'artworks'} · Showing {selected.length}</p>
 <JsonLd data={collectionSchema(topic.name,topicPath(topic),selected.map(a=>({name:a.title,path:pathFor('artworks',a.id)})))}/>
 <div className="sg-topic-grid">{selected.map(a=><Link key={a.id} href={pathFor('artworks',a.id)}>{artworkImage(a)?<img src={artworkImage(a)} alt={[a.title,a.artist,a.medium].filter(Boolean).join(' — ')} loading="lazy"/>:<div className="sg-topic-image-placeholder">Photograph coming soon</div>}<strong>{a.title}</strong><small>{[a.artist,a.medium].filter(Boolean).join(' · ')}</small></Link>)}</div>
 <Link className="sg-button" href={'/collections?q='+encodeURIComponent(topic.query)}>Explore in the artwork catalog</Link>
 <Discovery title="Discover more art" description="Explore other mediums and styles, browse by artist, or contact the gallery to plan a private viewing." links={[...otherTopics.map(t=>({name:t.name,href:topicPath(t)})),{name:'Artists',href:'/artists'},{name:'Art collecting journal',href:'/journal'},{name:'Contact the gallery',href:'/contact'}]}/>
 </div></Shell>;}
