import {validKeyword,type SearchKeyword} from './search.ts';

// Read only the already-public keyword fields with a publishable (not service-role) key.
export async function readSearchKeywords(origin:string,key:string):Promise<SearchKeyword[]>{
 if(!key.startsWith('sb_publishable_'))throw Error('Missing search publishable key');
 const base=new URL(origin);if(base.protocol!=='https:')throw Error('Invalid keyword backend');
 const url=new URL('/rest/v1/seo_keywords',base.origin);
 url.searchParams.set('select','keyword,category,target_page,priority');
 url.searchParams.set('order','keyword.asc');
 const all:SearchKeyword[]=[];
 const pageSize=200;
 for(let offset=0;;offset+=pageSize){
  url.searchParams.set('limit',String(pageSize));
  url.searchParams.set('offset',String(offset));
  const response=await fetch(url,{headers:{apikey:key},next:{revalidate:300},signal:AbortSignal.timeout(6000)});
  if(!response.ok)throw Error('Keyword service unavailable');
  const data:unknown=await response.json();
  if(!Array.isArray(data))throw Error('Invalid keyword response');
  all.push(...data.filter(validKeyword));
  if(data.length<pageSize)break;
 }
 return all;
}
export async function getSearchKeywords(){
 try{
  const keywords=await readSearchKeywords(process.env.SERAAI_SEARCH_URL||process.env.SERAAI_BACKEND_URL||'',process.env.SERAAI_SEARCH_PUBLIC_KEY||'');
  return {keywords,unavailable:false};
 }catch{return {keywords:[] as SearchKeyword[],unavailable:true};}
}
