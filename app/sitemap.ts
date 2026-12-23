import type { MetadataRoute } from 'next';
import {getGallery} from '../lib/gallery/server';
export const dynamic='force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
 const base='https://studioseraai.com';
 const data=await getGallery();
 if(data.unavailable)throw new Error('Public catalog unavailable');
 return [...['/','/collections','/artists','/events','/journal','/faq','/about','/contact','/privacy'].map(path=>({url:base+path})),...data.artworks.map(art=>({url:base+'/artworks/'+encodeURIComponent(String(art.id))}))];
}
