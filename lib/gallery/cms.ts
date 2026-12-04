import 'server-only';
import {cache} from 'react';
export type CmsFaq={id:string;group:string;question:string;answer:string;visible:boolean};
export type CmsArticle={id:string;title:string;category:string;summary:string;cover:string;body:string;visible:boolean};
export const readCms=cache(async(section:'faq'|'journal'):Promise<CmsFaq[]|CmsArticle[]>=>{
 const origin=process.env.SERAAI_BACKEND_URL;if(!origin)throw Error('Website content is temporarily unavailable');
 const base=new URL(origin);if(base.protocol!=='https:')throw Error('Invalid CMS configuration');
 const r=await fetch(base.origin+'/functions/v1/seraai-website-cms/public?section='+section,{cache:'no-store',signal:AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('Website content is temporarily unavailable');
 const data=await r.json() as {items?:CmsFaq[]|CmsArticle[]};
 if(!Array.isArray(data.items))throw Error('Invalid CMS response');
 return data.items.filter(item=>item.visible===true);
});
export async function getFaqs(){return await readCms('faq') as CmsFaq[];}
export async function getJournal(){return await readCms('journal') as CmsArticle[];}
export async function getArticle(id:string){return (await getJournal()).find(item=>item.id===id);}
