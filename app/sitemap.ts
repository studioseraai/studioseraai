import type {MetadataRoute} from 'next';
import {getGallery} from '../lib/gallery/server';
import {getJournal} from '../lib/gallery/cms';
import {getExhibitionEvents} from '../lib/gallery/exhibition-content';
import {exhibitionLineup} from './gallery-components/exhibitionLineup';
import {artistNames,assetUrl,pathFor} from '../lib/gallery/seo';
import {topics,topicPath,topicWorks} from '../lib/gallery/topics';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const [data,events,journal]=await Promise.all([getGallery(),getExhibitionEvents(),getJournal().catch(()=>[])]);
 if(data.unavailable)throw Error('Public catalog unavailable');
 const entries:MetadataRoute.Sitemap=[
  ...['/','/collections','/collections/catalogue','/artists','/events','/journal','/faq','/about','/contact','/privacy','/journal/buying-original-art-in-karachi'].map(path=>({url:assetUrl(path)})),
  ...data.artworks.map(a=>({url:assetUrl(pathFor('artworks',a.id)),images:a.photos?.filter(p=>p.id).map(p=>assetUrl('/api/gallery/image/'+encodeURIComponent(p.id)))})),
  ...artistNames(data.artworks).map(name=>({url:assetUrl(pathFor('artists',name))})),
  ...exhibitionLineup(events??data.events).map(e=>({url:assetUrl(pathFor('events',e.id))})),
  ...journal.map(j=>({url:assetUrl(pathFor('journal',j.id))})),
  ...topics.filter(t=>topicWorks(t,data.artworks).length).map(t=>({url:assetUrl(topicPath(t))}))
 ];
 return [...new Map(entries.map(e=>[e.url,e])).values()];
}
