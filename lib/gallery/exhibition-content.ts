import 'server-only';
export type ExhibitionContent={photos:{key:string;url:string}[];cover:string|null;coverUrl:string|null;instagram:string[];youtube:string};
const supported=new Set(['an-ode-to-the-masters-2026','safar-e-khayal-2026','sm-naqvi-november-2026']);
export async function getExhibitionContent(id:string):Promise<ExhibitionContent|null>{
 if(!supported.has(id))return null;
 try{
  const origin=new URL(process.env.SERAAI_BACKEND_URL||'');
  if(origin.protocol!=='https:')return null;
  const url=new URL('/functions/v1/exhibition-content/public',origin.origin);url.searchParams.set('event',id);
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(!response.ok)return null;
  const {content}=await response.json() as {content:ExhibitionContent|null};
  if(!content||!Array.isArray(content.photos)||!Array.isArray(content.instagram)||typeof content.youtube!=='string')return null;
  return content;
 }catch{return null;}
}
