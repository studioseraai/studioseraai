// Dedicated add-only endpoint. Never put a Supabase service-role key in a spreadsheet.
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const bytes=(s:string)=>new TextEncoder().encode(s);
async function digest(s:string){return new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s)));}
async function secureEqual(a:string,b:string){const x=await digest(a),y=await digest(b);let d=0;for(let i=0;i<x.length;i++)d|=x[i]^y[i];return d===0;}
const allowed=['legacyInventoryId','artist','title','medium','surface','width','height','style','theme','year','price','location','status','condition','ownership','notes'];
Deno.serve(async req=>{
 if(req.method!=='POST')return json({error:'Method not allowed'},405);
 const token=Deno.env.get('SERAAI_SHEET_TOKEN'),source=Deno.env.get('SERAAI_SHEET_ID');
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!token||token.length<32||!source||!url||!key)return json({error:'Sync not configured'},503);
 const supplied=req.headers.get('x-intake-token')||'';
 if(supplied.length>512||!await secureEqual(token,supplied))return json({error:'Unauthorized'},401);
 try{
   const raw=await req.text();if(bytes(raw).length>25000)return json({error:'Payload too large'},413);
   const body=JSON.parse(raw);
   if(body?.source!==source)return json({error:'Invalid source'},400);
   if(body.action==='test'){
     const result=await fetch(url+'/rest/v1/seraai_records?select=id&kind=eq.artwork&limit=1',{method:'HEAD',headers:{apikey:key,Authorization:'Bearer '+key,Prefer:'count=exact'}});
     const total=result.headers.get('content-range')?.split('/').pop();
     if(!result.ok||!total||!/^\d+$/.test(total))return json({error:'Database connection check failed'},502);
     return json({ok:true,status:'Connected',artworkCount:Number(total),writesEnabled:Deno.env.get('SERAAI_SHEET_WRITES_ENABLED')==='true'});
   }
   if(Deno.env.get('SERAAI_SHEET_WRITES_ENABLED')!=='true')return json({error:'Inventory writes are disabled'},503);
   if(!body?.row||typeof body.row!=='object'||Array.isArray(body.row))return json({error:'Invalid row'},400);
   const row:Record<string,string>={};
   for(const k of allowed){
     const value=body.row[k];if(value!=null&&typeof value!=='string'&&typeof value!=='number')return json({error:'Invalid field'},400);
     row[k]=String(value??'').trim();
   }
   const hash=Array.from(await digest(JSON.stringify(row))).map(b=>b.toString(16).padStart(2,'0')).join('');
   const result=await fetch(url+'/rest/v1/rpc/seraai_sheet_intake',{method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({p_source:source,p_row:row,p_hash:hash})});
   if(!result.ok)return json({error:'Inventory write failed; retry or contact administrator'},502);
   return json(await result.json());
 }catch{return json({error:'Invalid request or backend unavailable'},400);}
});
