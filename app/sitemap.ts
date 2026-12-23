import type {MetadataRoute} from 'next';
import {getGallery} from '../lib/gallery/server';
import {getJournal} from '../lib/gallery/cms';
import {getExhibitionEvents} from '../lib/gallery/exhibition-content';
import {exhibitionLineup} from './gallery-components/exhibitionLineup';
import {absoluteUrl,artworkPath,eventPath,journalPath,imageUrl} from '../lib/gallery/seo';

export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const [gallery,articles,liveEvents]=await Promise.all([getGallery(),getJournal(),getExhibitionEvents()]);
 // Prefer a retriable server error over an empty sitemap on a catalog outage.
 if(gallery.unavailable)throw Error('Public gallery catalog unavailable');
 const entries:MetadataRoute.Sitemap=['/','/collections','/artists','/events','/journal','/about','/contact','/faq','/privacy'].map(path=>({url:absoluteUrl(path)}));
 for(const art of gallery.artworks){
  if(!Number.isSafeInteger(art.id)||art.id<=0||!art.title?.trim())continue;
  const images=(art.photos??[]).filter(photo=>photo.id).map(photo=>imageUrl(photo.id));
  entries.push({url:absoluteUrl(artworkPath(art.id)),...(images.length?{images}:{})});
 }
 for(const event of exhibitionLineup(liveEvents??gallery.events))if(event.id&&event.title)entries.push({url:absoluteUrl(eventPath(event.id))});
 for(const article of articles)if(article.id&&article.title)entries.push({url:absoluteUrl(journalPath(article.id))});
 return [...new Map(entries.map(entry=>[entry.url,entry])).values()];
}
