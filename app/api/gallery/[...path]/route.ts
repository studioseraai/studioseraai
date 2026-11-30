import {galleryBackend} from '../../../../lib/gallery/server';
import {createHash} from 'node:crypto';
export const dynamic='force-dynamic';
const IMAGE_CACHE='public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800';
export async function GET(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params;
 if(path.length!==2||path[0]!=='image'||!/^[a-f0-9-]{36}$/i.test(path[1]))return new Response('Not found',{status:404});
 try{const r=await galleryBackend('image/'+path[1]);return new Response(r.body,{status:r.status,headers:{'Content-Type':r.headers.get('content-type')||'application/octet-stream','Cache-Control':r.ok?IMAGE_CACHE:'no-store','X-Content-Type-Options':'nosniff'}});}catch{return new Response('Image unavailable',{status:503});}
}
export async function POST(request:Request,{params}:{params:Promise<{path:string[]}>}){
 const {path}=await params;if(path.join('/')!=='inquire')return new Response('Not found',{status:404});
 if(request.headers.get('origin')!==new URL(request.url).origin)return new Response('Forbidden',{status:403});
 if(!request.headers.get('content-type')?.includes('application/json'))return new Response('JSON required',{status:415});
 try{const raw=await request.text();if(raw.length>12000)return new Response('Request too large',{status:413});const b=JSON.parse(raw);
 const ip=request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'unknown';
 b.rateKey=createHash('sha256').update((process.env.SERAAI_BACKEND_TOKEN||'')+ip.split(',')[0]).digest('hex');
 const r=await galleryBackend('inquire',{method:'POST',body:JSON.stringify(b)});
 // Preserve the durable inquiry even if the email provider is temporarily unavailable.
 if(r.status===201){
  let emailSent=false;
  try{
   const secret=process.env.SERAAI_CONTACT_MAIL_SECRET;
   if(!secret)throw Error('Notification integration is not configured');
   const subjects=['General inquiry','Private viewing','Artwork inquiry','Collaboration','Other'];
   const result=await fetch('https://seraai-mail.vercel.app/mail/api/seraai/contact-notification',{
    method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+secret},
    body:JSON.stringify({name:b.name,email:b.email,phone:b.phone,message:b.message,subject:subjects.includes(b.subject)?b.subject:undefined,preferred_date:b.preferred_date||'',artwork_id:b.artwork_id||'',consent:b.consent}),
    cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)
   });
   emailSent=result.ok;
   if(!emailSent)console.error('Website inquiry mail endpoint returned status',result.status);
  }catch{ /* Never discard or retry a saved inquiry on a mail transport error. */ }
  if(!emailSent)console.error('Website inquiry saved; Gmail notification unavailable');
  return Response.json({ok:true,emailSent},{status:201,headers:{'Cache-Control':'no-store'}});
 }
 return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 }catch{return Response.json({error:'Unable to send your inquiry. Please try again.'},{status:503});}
}
