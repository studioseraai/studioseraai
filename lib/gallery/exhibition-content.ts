import 'server-only';
import type {GalleryEvent} from './types';
export type ExhibitionContent={photos:{key:string;url:string}[];cover:string|null;coverUrl:string|null;instagram:string[];youtube:string};
const supported=new Set(['an-ode-to-the-masters-2026','safar-e-khayal-2026','sm-naqvi-november-2026','98884d7c-d0ae-4584-ab9c-218daeec40a4']);
const origin=()=>new URL(process.env.SERAAI_BACKEND_URL||'https://igkabecikbcjsccndjol.supabase.co');
const validKey=(id:string,key:string)=>supported.has(id)&&key.startsWith(id+'/')&&/^[a-f0-9-]{36}\.(webp|jpg|png)$/.test(key.slice(id.length+1));
const stableUrl=(id:string,key:string)=>'/api/gallery/exhibition-image?event='+encodeURIComponent(id)+'&file='+encodeURIComponent(key.slice(id.length+1));
async function readContent(id:string,view:'full'|'cover'='full',fresh=false):Promise<ExhibitionContent|null>{
 if(!supported.has(id))return null;
 const base=origin();if(base.protocol!=='https:')throw Error('Invalid gallery origin');
 const url=new URL('/functions/v1/exhibition-content/public',base.origin);url.searchParams.set('event',id);
 if(view==='cover')url.searchParams.set('view','cover');
 const response=await fetch(url,{...(fresh?{cache:'no-store' as const}:{next:{revalidate:60}}),signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw Error('Exhibition service unavailable');
 const {content}=await response.json() as {content:ExhibitionContent|null};
 if(!content)return null;
 if(!Array.isArray(content.photos)||!Array.isArray(content.instagram)||typeof content.youtube!=='string')throw Error('Invalid exhibition content');
 return content;
}
export async function getExhibitionContent(id:string,view:'full'|'cover'='full'):Promise<ExhibitionContent|null>{
 try{
  const content=await readContent(id,view,id==='98884d7c-d0ae-4584-ab9c-218daeec40a4');if(!content)return null;
  return {...content,photos:content.photos.filter(p=>validKey(id,p.key)).map(p=>({key:p.key,url:stableUrl(id,p.key)})),coverUrl:content.cover&&validKey(id,content.cover)?stableUrl(id,content.cover):null};
 }catch{return null;}
}
// Resolve only photographs currently listed in published exhibition content.
// No arbitrary storage keys, user-supplied hosts, or service credentials are exposed.
export async function fetchExhibitionImage(id:string,file:string):Promise<Response|null>{
 const key=id+'/'+file;if(!validKey(id,key))return null;
 for(const fresh of [false,true]){
  const c=await readContent(id,'full',fresh);
  const candidate=c?.cover===key?c.coverUrl:c?.photos.find(p=>p.key===key)?.url;
  if(!candidate){if(!fresh)continue;return null;}
  const url=new URL(candidate);
  if(url.origin!==origin().origin||url.pathname!=='/storage/v1/object/sign/seraai-exhibitions/'+key||!url.searchParams.has('token'))return null;
  const r=await fetch(url,{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000)});
  if(r.ok)return r;
  if(r.status!==400&&r.status!==401&&r.status!==403&&r.status!==404)throw Error('Storage image unavailable');
 }
 throw Error('Storage image unavailable');
}

/** Lightweight published events feed; no artwork inventory or image signing. */
export async function getExhibitionEvents():Promise<GalleryEvent[]|null>{
 try{
  const base=origin();
  if(base.protocol!=='https:')return null;
  const response=await fetch(new URL('/functions/v1/exhibition-content/events',base.origin),{next:{revalidate:60},signal:AbortSignal.timeout(4500)});
  if(!response.ok)return null;
  const {events}=await response.json() as {events:GalleryEvent[]};
  return Array.isArray(events)?events:null;
 }catch{return null;}
}
/** Only the gallery's local or explicitly allowed signed storage images use the optimizer. */
export function canOptimizeExhibitionImage(src:string):boolean{
 if(src.startsWith('/api/gallery/exhibition-image?'))return false;
 if(src.startsWith('/')&&!src.startsWith('//'))return true;
 try{const url=new URL(src);return url.protocol==='https:'&&url.hostname==='igkabecikbcjsccndjol.supabase.co'&&url.pathname.startsWith('/storage/v1/object/sign/seraai-exhibitions/');}catch{return false;}
}
