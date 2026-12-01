import 'server-only';
import type {GalleryEvent} from './types';
export type ExhibitionContent={photos:{key:string;url:string}[];cover:string|null;coverUrl:string|null;instagram:string[];youtube:string};
const supported=new Set(['an-ode-to-the-masters-2026','safar-e-khayal-2026','sm-naqvi-november-2026']);
export async function getExhibitionContent(id:string,view:'full'|'cover'='full'):Promise<ExhibitionContent|null>{
 if(!supported.has(id))return null;
 try{
  const origin=new URL(process.env.SERAAI_BACKEND_URL||'');
  if(origin.protocol!=='https:')return null;
  const url=new URL('/functions/v1/exhibition-content/public',origin.origin);url.searchParams.set('event',id);
  if(view==='cover')url.searchParams.set('view','cover');
  const response=await fetch(url,{next:{revalidate:60},signal:AbortSignal.timeout(5000)});
  if(!response.ok)return null;
  const {content}=await response.json() as {content:ExhibitionContent|null};
  if(!content||!Array.isArray(content.photos)||!Array.isArray(content.instagram)||typeof content.youtube!=='string')return null;
  return content;
 }catch{return null;}
}

/** Lightweight published events feed; no artwork inventory or image signing. */
export async function getExhibitionEvents():Promise<GalleryEvent[]|null>{
 try{
  const origin=new URL(process.env.SERAAI_BACKEND_URL||'');
  if(origin.protocol!=='https:')return null;
  const response=await fetch(new URL('/functions/v1/exhibition-content/events',origin.origin),{next:{revalidate:60},signal:AbortSignal.timeout(4500)});
  if(!response.ok)return null;
  const {events}=await response.json() as {events:GalleryEvent[]};
  return Array.isArray(events)?events:null;
 }catch{return null;}
}
/** Only the gallery's local or explicitly allowed signed storage images use the optimizer. */
export function canOptimizeExhibitionImage(src:string):boolean{
 if(src.startsWith('/')&&!src.startsWith('//'))return true;
 try{const url=new URL(src);return url.protocol==='https:'&&url.hostname==='igkabecikbcjsccndjol.supabase.co'&&url.pathname.startsWith('/storage/v1/object/sign/seraai-exhibitions/');}catch{return false;}
}
