import {notFound} from 'next/navigation';
export const dynamic='force-dynamic';
export async function GET(_request:Request,{params}:{params:Promise<{token:string}>}){
 const {token}=await params;
 if(!/^[A-Za-z0-9_-]{21}[AQgw]$/.test(token))notFound();
 const origin=process.env.SERAAI_BACKEND_URL;
 if(!origin)return new Response('Artwork service temporarily unavailable',{status:503});
 try{
 const base=new URL(origin);if(base.protocol!=='https:')throw Error('Invalid backend');
 const url=new URL('/functions/v1/seraai-artwork-qr',base.origin);
 url.searchParams.set('mode','resolve');url.searchParams.set('token',token);
 const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(r.status===404)return new Response('This artwork is not currently available on the public gallery.',{status:404,headers:{'Cache-Control':'no-store'}});
 if(!r.ok)throw Error('Lookup failed');
 const data=await r.json() as {artwork_id:number};
 if(!Number.isSafeInteger(data.artwork_id)||data.artwork_id<=0)throw Error('Invalid artwork');
 return new Response(null,{status:307,headers:{Location:'/artworks/'+data.artwork_id,'Cache-Control':'no-store'}});
 }catch{return new Response('Artwork service temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store'}});}
}
