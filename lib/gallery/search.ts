import type {Artwork} from './types';

export const searchPages={'/':'Home – Studio Seraai','/artists':'Artists','/collections':'Artworks','/events':'Exhibitions'} as const;
export type SearchPage=keyof typeof searchPages;
export type SearchKeyword={keyword:string;category:string;target_page:SearchPage;priority:string};
export const normalizeSearch=(s:string)=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\bwatercolor\b/g,'watercolour');
export const tokens=(s:string)=>normalizeSearch(s).split(' ').filter(Boolean);
export function validKeyword(x:unknown):x is SearchKeyword{
 if(!x||typeof x!=='object')return false;
 const k=x as Record<string,unknown>;
 return typeof k.keyword==='string'&&!!normalizeSearch(k.keyword)&&typeof k.category==='string'&&typeof k.priority==='string'&&typeof k.target_page==='string'&&Object.hasOwn(searchPages,k.target_page);
}
export function matchKeywords(query:string,keywords:SearchKeyword[]){
 const q=normalizeSearch(query);if(!q)return [];
 const parts=tokens(q);
 return keywords.map(k=>{
  const normalized=normalizeSearch(k.keyword), words=tokens(normalized);
  const score=normalized===q?3:normalized.startsWith(q)?2:parts.every(part=>words.some(word=>word.startsWith(part)))?1:0;
  return {k,score};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||Number(b.k.priority.toLowerCase()==='high')-Number(a.k.priority.toLowerCase()==='high')||a.k.keyword.length-b.k.keyword.length||a.k.keyword.localeCompare(b.k.keyword)).map(x=>x.k);
}
export function keywordDestination(k:SearchKeyword){
 return k.target_page==='/collections'?'/collections?q='+encodeURIComponent(k.keyword):k.target_page;
}
export function exactKeyword(query:string,keywords:SearchKeyword[]){
 return keywords.find(k=>normalizeSearch(k.keyword)===normalizeSearch(query));
}
export function textMatches(query:string,text:string){
 const words=tokens(query), hay=normalizeSearch(text);
 return words.length>0&&words.every(word=>hay.includes(word));
}
const mediumRules:[RegExp,string[]][]=[
 [/\bacrylic\b/,['acrylic']],[/\boil\b/,['oil']],[/\bwatercolour\b/,['watercolour','water color','water colour']],
 [/\bcharcoal\b/,['charcoal']],[/\bmixed media\b/,['mixed media']],[/\bpen and ink\b/,['pen','ink']],
 [/\bdrawings\b/,['drawing','pencil','charcoal','graphite','ink']],[/\bminiature\b/,['miniature']],
];
const styleRules:[RegExp,string[]][]=[
 [/\babstract\b/,['abstract']],[/\bconceptual\b/,['conceptual']],[/\bcontemporary\b/,['contemporary']],
 [/\bcultural\b|\bsindhi\b/,['cultural','sindhi']],[/\bexpressionist\b/,['expressionis']],
 [/\bfigurative\b/,['figurative','figure']],[/\blandscape\b/,['landscape']],[/\bminiature\b/,['miniature']],
 [/\bportrait\b/,['portrait']],[/\brealistic\b/,['realism','realist']],[/\bstill life\b/,['still life']],
 [/\bsurrealist\b/,['surreal']],[/\btraditional\b/,['traditional']],
];
export function artworkMatches(a:Artwork,query:string,keywords:SearchKeyword[]){
 const q=normalizeSearch(query);if(!q)return true;
 const hay=normalizeSearch([a.title,a.artist,a.medium,a.style,a.theme,a.surface,a.size,a.description,a.year,a.status].join(' '));
 if(textMatches(query,hay))return true;
 const keyword=exactKeyword(query,keywords);
 if(!keyword||keyword.target_page!=='/collections')return false;
 // Broad discovery/buying phrases link to the collection, rather than falsely
 // asserting that every artwork is affordable, rare, certified, or available.
 if(keyword.category==='Islamic calligraphy'){
  const isCalligraphy=/cal{1,2}igraph|quranic|islamic/.test(hay);
  const specific=q.match(/\b(ayat ul kursi|bismillah|allah)\b/);
  return isCalligraphy&&(!specific||hay.includes(specific[0]));
 }
 const rules=keyword.category==='Art styles'?styleRules:keyword.category==='Art mediums'?mediumRules:[...mediumRules,...styleRules];
 const matched=rules.filter(([pattern])=>pattern.test(q));
 if(matched.length&&!matched.every(([,terms])=>terms.some(t=>hay.includes(t))))return false;
 if(/\bcanvas\b/.test(q)&&!hay.includes('canvas'))return false;
 if(/\bpaper\b/.test(q)&&!hay.includes('paper'))return false;
 if(/\bwasli\b/.test(q)&&!hay.includes('wasli'))return false;
 return true;
}
export function isBroadCollectionKeyword(q:string,keywords:SearchKeyword[]){
 const k=exactKeyword(q,keywords);return !!k&&k.target_page==='/collections'&&!['Art styles','Art mediums','Islamic calligraphy'].includes(k.category)&&![...mediumRules,...styleRules].some(([r])=>r.test(normalizeSearch(q)))&&!/\b(canvas|paper|wasli)\b/.test(normalizeSearch(q));
}
