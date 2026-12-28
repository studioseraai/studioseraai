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
 const {path}=await params;if(path.join('/')==='portfolio')return submitPortfolio(request);if(path.join('/')!=='inquire')return new Response('Not found',{status:404});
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
   const receipt=await result.json().catch(()=>null);
   emailSent=result.ok&&typeof receipt==='object'&&receipt!==null&&'ok' in receipt&&receipt.ok===true;
   if(!emailSent)console.error('Website inquiry mail endpoint returned status',result.status);
  }catch{ /* Never discard or retry a saved inquiry on a mail transport error. */ }
  if(!emailSent)console.error('Website inquiry saved; Gmail notification unavailable');
  return Response.json({ok:true,emailSent},{status:201,headers:{'Cache-Control':'no-store'}});
 }
 return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 }catch{return Response.json({error:'Unable to send your inquiry. Please try again.'},{status:503});}
}

/** Forward documents as binary multipart, never base64 JSON, to stay under Vercel's request ceiling. */
async function submitPortfolio(request:Request){
 if(request.headers.get('origin')!==new URL(request.url).origin)return Response.json({error:'Forbidden'},{status:403});
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return Response.json({error:'Multipart form required'},{status:415});
 if(Number(request.headers.get('content-length')||0)>4_000_000)return Response.json({error:'Attachments must be 3.5 MB or less in total.'},{status:413});
 try{
  const form=await request.formData();
  const raw=form.get('inquiry');
  if(typeof raw!=='string'||raw.length>12000)return Response.json({error:'Invalid submission'},{status:400});
  const b=JSON.parse(raw);
  if(!b||typeof b!=='object'||b.subject!=='Artist portfolio'||b.website||typeof b.message!=='string'||b.message.length>4000||b.consent!==true)return Response.json({error:'Please check your message and consent.'},{status:400});
  const outbound=new FormData();
  let total=0;
  const seen=new Set<string>();
  for(const [field,part] of form.entries()){
   if(field==='inquiry')continue;
   if(!['resume','portfolio'].includes(field)||seen.has(field)||typeof part==='string'||!part.size)return Response.json({error:'Invalid attachment.'},{status:400});
   seen.add(field);total+=part.size;
   if(total>3_500_000)return Response.json({error:'Attachments must be 3.5 MB or less in total. Use a link for larger files.'},{status:413});
   const sig=new Uint8Array(await part.slice(0,8).arrayBuffer());
   const valid=(part.type==='application/pdf'&&String.fromCharCode(...sig.slice(0,5))==='%PDF-')||(field==='portfolio'&&part.type==='image/jpeg'&&sig[0]===255&&sig[1]===216&&sig[2]===255)||(field==='portfolio'&&part.type==='image/png'&&[137,80,78,71,13,10,26,10].every((n,i)=>sig[i]===n));
   if(!valid)return Response.json({error:'Use PDF for résumé and PDF, JPG or PNG for portfolio.'},{status:400});
   outbound.append(field,part);
  }
  if(!total&&!/\n\nPortfolio link: https?:\/\//.test(b.message))return Response.json({error:'Attach a document or provide a portfolio link.'},{status:400});
  const ip=request.headers.get('x-vercel-forwarded-for')||request.headers.get('x-forwarded-for')||'unknown';
  const secret=process.env.SERAAI_CONTACT_MAIL_SECRET;
  if(!secret)return Response.json({error:'Email delivery is temporarily unavailable. Please email studioseraai@gmail.com directly.'},{status:503});
  const payload={name:b.name,email:b.email,phone:'',subject:'Artist portfolio',message:b.message,preferred_date:'',artwork_id:'',consent:true};
  const saved=await galleryBackend('inquire',{method:'POST',body:JSON.stringify({...payload,website:'',rateKey:createHash('sha256').update((process.env.SERAAI_BACKEND_TOKEN||'')+ip.split(',')[0]).digest('hex')})});
  if(saved.status!==201)return new Response(saved.body,{status:saved.status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
  outbound.set('inquiry',JSON.stringify(payload));
  try{
   const result=await fetch('https://seraai-mail.vercel.app/mail/api/seraai/contact-notification',{method:'POST',headers:{Authorization:'Bearer '+secret},body:outbound,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(25000)});
   const receipt:unknown=await result.json();
   if(result.ok&&typeof receipt==='object'&&receipt!==null&&'ok' in receipt&&receipt.ok===true)return Response.json({ok:true,emailSent:true},{status:201,headers:{'Cache-Control':'no-store'}});
  }catch{/* Do not claim successful document delivery. */}
  return Response.json({error:'Your inquiry was recorded, but the documents could not be confirmed as emailed. Please email studioseraai@gmail.com directly with your documents.',emailSent:false},{status:502});
 }catch{return Response.json({error:'Unable to submit your portfolio. Please try again.'},{status:503});}
}
