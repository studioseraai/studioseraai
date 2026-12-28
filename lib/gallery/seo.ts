import type {Artwork,GalleryEvent} from './types';
import type {SearchKeyword,SearchPage} from './search';

export const SITE='https://studioseraai.com';
export const GALLERY_ID=SITE+'/#gallery';
export const WEBSITE_ID=SITE+'/#website';
export const LOGO='/brand/studio-seraai-logo.png';
export const SOCIAL_IMAGE='/gallery/hero.webp';
export const galleryFacts={name:'Studio Seraai',profileName:'STUDIO SERAAI | CONTEMPORARY AND COMMERCIAL ART GALLERY',street:'1st Floor, 40-C, Lane 4, Shahbaz Commercial, DHA Phase 6',city:'Karachi',region:'Sindh',postalCode:'75500',country:'PK',phone:'+92 300 1737224',maps:'https://maps.app.goo.gl/ZFB4s8X9CwBd1M7G8',profile:'https://www.google.com/maps?cid=1343567145364115034',review:'https://search.google.com/local/writereview?placeid=ChIJm8-qqqE9sz4RWk5QPzNPpRI',latitude:24.7947103,longitude:67.0493395} as const;
export const pageSeo={
 '/':{title:'Art Gallery in Karachi, DHA | Studio Seraai',description:'Visit Studio Seraai, a contemporary commercial art gallery in DHA Phase 6, Karachi. Discover original Pakistani paintings, artists and curated exhibitions.'},
 '/collections':{title:'Pakistani Paintings for Sale in Karachi | Studio Seraai',description:'Explore original Pakistani paintings, abstract art and Islamic calligraphy in Karachi. Contact Studio Seraai to inquire about artwork availability and private viewings.'},
 '/artists':{title:'Pakistani Artists & Their Artworks | Studio Seraai',description:'Discover established and emerging artists represented in Studio Seraai’s published collection. Explore original paintings and artworks by artist in Karachi.'},
 '/events':{title:'Art Exhibitions in Karachi | Studio Seraai',description:'Discover solo and group art exhibitions at Studio Seraai in DHA Karachi, including Life Unframed, Symphony of Hues and the gallery exhibition archive.'},
 '/about':{title:'About Studio Seraai | Contemporary Art Gallery in Karachi',description:'Learn about Studio Seraai, a contemporary commercial art gallery in DHA, Karachi, connecting Pakistani artists and collectors through curated exhibitions.'},
 '/contact':{title:'Visit Studio Seraai | Art Gallery in DHA Phase 6 Karachi',description:'Visit Studio Seraai at 40-C Lane 4, Shahbaz Commercial, DHA Phase 6, Karachi. Contact the gallery to inquire about original artwork or arrange a private viewing.'},
 '/faq':{title:'Art Buying, Viewings & Artist Submissions | Studio Seraai FAQ',description:'Find answers about buying original art, requesting private viewings, artist submissions, authenticity and caring for artworks at Studio Seraai.'},
 '/journal':{title:'Pakistani Art, Culture & Collecting | Studio Seraai Journal',description:'Read the Studio Seraai Journal for editorial features on art, artists, materials, provenance and collecting with confidence.'},
 '/privacy':{title:'Privacy Policy | Studio Seraai',description:'Learn how Studio Seraai handles your website and WhatsApp inquiries and personal information.'}
} as const;
export const pageKeywords=(path:SearchPage,rows:SearchKeyword[])=>[...new Set(rows.filter(k=>k.target_page===path).map(k=>k.keyword.trim()).filter(Boolean))];
// Vercel's dynamic routing can preserve percent-encoded spaces in names. Use
// stable URL-safe artist identifiers, with a full-name fingerprint to distinguish
// names whose punctuation or accents normalize to the same readable slug.
export function artistSlug(name:string){
 const exact=name.trim();
 const readable=exact.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'artist';
 let hash=2166136261;
 for(const c of exact){hash=Math.imul(hash^c.codePointAt(0)!,16777619);}
 return readable+'-'+(hash>>>0).toString(16).padStart(8,'0');
}
export const pathFor=(type:'artists'|'artworks'|'events'|'journal',id:string|number)=>'/'+type+'/'+(type==='artists'?artistSlug(String(id)):encodeURIComponent(String(id)));
export function resolveArtist(names:string[],slug:string){
 const canonical=names.find(name=>artistSlug(name)===slug);
 if(canonical)return canonical;
 // Keep legacy encoded-name links working, including an extra encoding layer.
 let legacy=slug;
 for(let i=0;i<3;i++){const matched=names.find(name=>name===legacy);if(matched)return matched;try{const decoded=decodeURIComponent(legacy);if(decoded===legacy)break;legacy=decoded;}catch{break;}}
 return undefined;
}
export const artworkImage=(a:Artwork)=>a.photos?.[0]?.id?'/api/gallery/image/'+encodeURIComponent(a.photos[0].id):undefined;
export const assetUrl=(path:string)=>new URL(path,SITE).href;
// Match the existing directory rules, and keep names canonical without inventing identities.
export function artistNames(artworks:Artwork[]){
 return [...new Set(artworks.map(a=>a.artist?.trim()).filter((n):n is string=>!!n&&n.replace(/\s+/g,' ').toLowerCase()!=='zulfiqar ali'))].sort((a,b)=>a.localeCompare(b));
}
export function artistWorks(artworks:Artwork[],name:string){return artworks.filter(a=>a.artist?.trim()===name);}
export function excerpt(value:string,max=155){const plain=value.replace(/\s+/g,' ').trim();return plain.length<=max?plain:plain.slice(0,max-1).replace(/\s+\S*$/,'')+'…';}
export function artworkText(a:Artwork){
 return excerpt('Explore '+(a.title||'this artwork')+(a.artist?' by '+a.artist:'')+([a.medium,a.surface,a.style,a.size].filter(Boolean).length?' — '+[a.medium,a.surface,a.style,a.size].filter(Boolean).join(', '):'')+'. View details and inquire at Studio Seraai, Karachi.',160);
}
export function breadcrumb(items:{name:string;path:string}[]){
 return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{name:'Home',path:'/'},...items].map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,item:assetUrl(x.path)}))};
}
export function collectionSchema(name:string,path:string,links:{name:string;path:string}[]){
 return {'@context':'https://schema.org','@type':'CollectionPage',name,url:assetUrl(path),isPartOf:{'@id':WEBSITE_ID},mainEntity:links.length?{'@type':'ItemList',itemListElement:links.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,url:assetUrl(x.path)}))}:undefined};
}
export function gallerySchema(){
 return {'@context':'https://schema.org','@graph':[
  {'@type':'ArtGallery','@id':GALLERY_ID,name:galleryFacts.name,alternateName:galleryFacts.profileName,url:SITE,description:'A contemporary commercial art gallery in Shahbaz Commercial, DHA Phase 6, Karachi, exhibiting original Pakistani paintings, calligraphy and curated exhibitions by established and emerging artists.',logo:assetUrl(LOGO),telephone:galleryFacts.phone,hasMap:galleryFacts.profile,geo:{'@type':'GeoCoordinates',latitude:galleryFacts.latitude,longitude:galleryFacts.longitude},address:{'@type':'PostalAddress',streetAddress:galleryFacts.street,addressLocality:galleryFacts.city,addressRegion:galleryFacts.region,postalCode:galleryFacts.postalCode,addressCountry:galleryFacts.country},openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],opens:'11:00',closes:'20:00'}],sameAs:[galleryFacts.profile,'https://www.instagram.com/studioseraai_/','https://www.pinterest.com/studioseraai/','https://x.com/studioseraai','https://www.youtube.com/channel/UC4sp_C-lEp9Iw82owk_uKaw','https://www.tiktok.com/@studioseraai']},
  {'@type':'WebSite','@id':WEBSITE_ID,name:galleryFacts.name,url:SITE,publisher:{'@id':GALLERY_ID},inLanguage:'en-PK'}
 ]};
}
export function visualArtworkSchema(a:Artwork){
 const path=pathFor('artworks',a.id),image=artworkImage(a);
 return {'@context':'https://schema.org','@type':'VisualArtwork','@id':assetUrl(path)+'#artwork',name:a.title,url:assetUrl(path),description:a.description||undefined,creator:a.artist?{'@type':'Person',name:a.artist}:undefined,artMedium:a.medium||undefined,artworkSurface:a.surface||undefined,image:image?assetUrl(image):undefined};
}
export function exhibitionSchema(event:GalleryEvent,image?:string){
 const path=pathFor('events',event.id);
 // Use the event's published start; only supply explicit end dates where verified.
 const end=event.id==='98884d7c-d0ae-4584-ab9c-218daeec40a4'?'2026-12-27T20:00:00+05:00':event.id==='sm-naqvi-november-2026'?'2026-11-25T20:00:00+05:00':undefined;
 return {'@context':'https://schema.org','@type':'ExhibitionEvent','@id':assetUrl(path)+'#event',name:event.title,url:assetUrl(path),description:event.description,startDate:event.starts_at,endDate:end,image:image?assetUrl(image):undefined,location:{'@type':'Place',name:event.venue,address:/studio seraai/i.test(event.venue)?{'@type':'PostalAddress',streetAddress:galleryFacts.street,addressLocality:galleryFacts.city,addressRegion:galleryFacts.region,addressCountry:galleryFacts.country}:undefined},organizer:{'@id':GALLERY_ID},eventAttendanceMode:'https://schema.org/OfflineEventAttendanceMode'};
}
export const safeJson=(value:unknown)=>JSON.stringify(value).replace(/</g,'\\u003c');

export function articleSchema(article:{id:string;title:string;summary:string;cover:string;category:string}){
 const path=pathFor('journal',article.id);
 return {'@context':'https://schema.org','@type':'Article','@id':assetUrl(path)+'#article',headline:article.title,description:article.summary,url:assetUrl(path),mainEntityOfPage:assetUrl(path),image:article.cover?assetUrl(article.cover):undefined,articleSection:article.category,publisher:{'@id':GALLERY_ID},inLanguage:'en-PK'};
}
export function artistHref(name:string){return name.trim().replace(/\s+/g,' ').toLowerCase()==='zulfiqar ali'?'/collections?artist='+encodeURIComponent(name):pathFor('artists',name.trim());}
