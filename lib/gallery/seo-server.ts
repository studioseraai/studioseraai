import 'server-only';
import type {Metadata} from 'next';
import {cache} from 'react';
import {getSearchKeywords} from './search-keywords';
import {pageSeo,pageKeywords,SOCIAL_IMAGE,excerpt} from './seo';
import type {SearchPage} from './search';
const mapped=cache(getSearchKeywords);
export function seoMetadata(path:string,title:string,description:string,options:{image?:string;kind?:'website'|'article';keywords?:string[];noindex?:boolean}={}):Metadata{
 description=excerpt(description,165);
 const image=options.image||SOCIAL_IMAGE;
 return {title,description,alternates:{canonical:path},keywords:options.keywords?.length?options.keywords:undefined,
  robots:options.noindex?{index:false,follow:true}:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large'}},
  openGraph:{title,description,url:path,siteName:'Studio Seraai',locale:'en_PK',type:options.kind||'website',images:[{url:image,alt:title}]},
  twitter:{card:'summary_large_image',title,description,images:[image]}};
}
export function staticPageMetadata(path:keyof typeof pageSeo){const info=pageSeo[path];return seoMetadata(path,info.title,info.description);}
export async function keywordPageMetadata(path:SearchPage,noindex=false){
 const {keywords}=await mapped();
 const info=pageSeo[path];
 return seoMetadata(path,info.title,info.description,{keywords:pageKeywords(path,keywords),noindex});
}
export const missingMetadata=(title:string):Metadata=>({title:title+' | Studio Seraai',robots:{index:false,follow:false}});
