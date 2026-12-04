import {fetchExhibitionImage} from '../../../../lib/gallery/exhibition-content';
export const dynamic='force-dynamic';
export const runtime='nodejs';
export async function GET(request:Request){
 const u=new URL(request.url),id=u.searchParams.get('event')||'',file=u.searchParams.get('file')||'';
 try{
  const r=await fetchExhibitionImage(id,file);
  if(!r)return new Response('Image not found',{status:404,headers:{'Cache-Control':'no-store'}});
  const type=(r.headers.get('content-type')||'').split(';')[0];
  if(!['image/webp','image/jpeg','image/png'].includes(type)||!r.body)return new Response('Image unavailable',{status:502,headers:{'Cache-Control':'no-store'}});
  return new Response(r.body,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=60, s-maxage=60','X-Content-Type-Options':'nosniff'}});
 }catch{return new Response('Image temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store','Retry-After':'10'}});}
}
