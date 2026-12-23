import type {Metadata} from 'next';
import type {Artwork,GalleryEvent} from './types';
import {formatArtworkDimensions} from './types';
import type {CmsArticle,CmsFaq} from './cms';

export const SITE_URL='https://studioseraai.com';
export const GALLERY_ID=SITE_URL+'/#gallery';
export const SITE_ID=SITE_URL+'/#website';
export const DEFAULT_IMAGE='/gallery/studio-seraai-office-about.webp';
export const SITE_NAME='Studio Seraai';
export function absoluteUrl(path:string){return new URL(path,SITE_URL).href;}
export function artworkPath(id:number|string){return '/artworks/'+encodeURIComponent(String(id));}
export function eventPath(id:string){return '/events/'+encodeURIComponent(id);}
export function journalPath(id:string){return '/journal/'+encodeURIComponent(id);}
export function imageUrl(id:string){return absoluteUrl('/api/gallery/image/'+encodeURIComponent(id));}
function clean(value:string,max=160){const text=value.replace(/\s+/g,' ').trim();return text.length>max?text.slice(0,max-1).trimEnd()+'…':text;}
export function pageMetadata(path:string,title:string,description:string,image=DEFAULT_IMAGE,type:'website'|'article'='website'):Metadata{
 const url=absoluteUrl(path);
 const summary=clean(description);
 return {title,description:summary,alternates:{canonical:url},openGraph:{type,url,siteName:SITE_NAME,locale:'en_PK',title,description:summary,images:[{url:absoluteUrl(image),alt:title}]},twitter:{card:'summary_large_image',title,description:summary,images:[absoluteUrl(image)]}};
}
export const GALLERY_ADDRESS={'@type':'PostalAddress',streetAddress:'1st Floor, 40-C, Lane 4, Shahbaz Commercial, DHA Phase 6',addressLocality:'Karachi',addressRegion:'Sindh',addressCountry:'PK'};
export const GALLERY_SCHEMA={
 '@context':'https://schema.org','@type':'ArtGallery','@id':GALLERY_ID,name:SITE_NAME,url:SITE_URL+'/',description:'Art gallery in DHA Phase 6, Karachi, exhibiting original Pakistani art and connecting artists with collectors.',
 image:absoluteUrl(DEFAULT_IMAGE),logo:absoluteUrl('/brand/studio-seraai-logo.png'),telephone:'+923001737224',address:GALLERY_ADDRESS,
 openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opens:'11:00',closes:'20:00'}],
 sameAs:['https://www.instagram.com/studioseraai_/','https://www.youtube.com/channel/UC4sp_C-lEp9Iw82owk_uKaw','https://www.pinterest.com/studioseraai/','https://www.threads.com/@studioseraai_','https://x.com/studioseraai','https://www.tiktok.com/@studioseraai']
};
export const WEBSITE_SCHEMA={'@context':'https://schema.org','@type':'WebSite','@id':SITE_ID,name:SITE_NAME,url:SITE_URL+'/',publisher:{'@id':GALLERY_ID},inLanguage:'en'};
export function artworkMetadata(art:Artwork):Metadata{
 const subject=art.title+(art.artist?' by '+art.artist:'');
 const details=[art.medium,art.surface,formatArtworkDimensions(art)].filter(Boolean).join(' · ');
 return pageMetadata(artworkPath(art.id),subject+' | Studio Seraai',`${subject}${details?' — '+details:''}. Enquire about this original artwork at Studio Seraai, Karachi.`,art.photos?.[0]?.id?imageUrl(art.photos[0].id):DEFAULT_IMAGE);
}
export function artworkSchema(art:Artwork){
 return {'@context':'https://schema.org','@type':'VisualArtwork','@id':absoluteUrl(artworkPath(art.id))+'#artwork',name:art.title,url:absoluteUrl(artworkPath(art.id)),...(art.artist?{creator:{'@type':'Person',name:art.artist}}:{}),...(art.description?{description:art.description}:{}),...(art.medium?{artMedium:art.medium}:{}),...(art.surface?{artworkSurface:art.surface}:{}),...(formatArtworkDimensions(art)?{size:formatArtworkDimensions(art)}:{}),...(art.photos?.length?{image:art.photos.filter(p=>p.id).map(p=>imageUrl(p.id))}:{}),provider:{'@id':GALLERY_ID}};
}
export function faqSchema(items:CmsFaq[]){
 return {'@context':'https://schema.org','@type':'FAQPage','@id':absoluteUrl('/faq')+'#faq',url:absoluteUrl('/faq'),mainEntity:items.filter(i=>i.question?.trim()&&i.answer?.trim()).map(i=>({'@type':'Question',name:i.question,acceptedAnswer:{'@type':'Answer',text:i.answer}}))};
}
export function journalMetadata(a:CmsArticle):Metadata{return pageMetadata(journalPath(a.id),a.title+' — Studio Seraai Journal',a.summary,a.cover||DEFAULT_IMAGE,'article');}
export function journalSchema(a:CmsArticle){
 return {'@context':'https://schema.org','@type':'Article','@id':absoluteUrl(journalPath(a.id))+'#article',headline:a.title,description:a.summary,url:absoluteUrl(journalPath(a.id)),mainEntityOfPage:absoluteUrl(journalPath(a.id)),author:{'@type':'Organization',name:'Studio Seraai Journal'},publisher:{'@id':GALLERY_ID},...(a.cover?{image:absoluteUrl(a.cover)}:{})};
}
export function eventMetadata(e:GalleryEvent,image?:string|null):Metadata{return pageMetadata(eventPath(e.id),e.title+' | Exhibitions at Studio Seraai',e.description||e.title+' — art exhibition at '+e.venue+'.',image||DEFAULT_IMAGE);}
export function eventSchema(e:GalleryEvent,image?:string|null){
 const ownVenue=/studio\s+seraai/i.test(e.venue);
 return {'@context':'https://schema.org','@type':'ExhibitionEvent','@id':absoluteUrl(eventPath(e.id))+'#event',name:e.title,url:absoluteUrl(eventPath(e.id)),description:e.description,startDate:e.starts_at,location:{'@type':'Place',name:e.venue,...(ownVenue?{address:GALLERY_ADDRESS}:{})},organizer:{'@id':GALLERY_ID},...(image?{image:absoluteUrl(image)}:{})};
}
