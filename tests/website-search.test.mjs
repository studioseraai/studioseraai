import {test} from 'node:test';
import assert from 'node:assert/strict';
import {matchKeywords,keywordDestination,artworkMatches,validKeyword,searchPages,isBroadCollectionKeyword} from '../lib/gallery/search.ts';
import {readSearchKeywords,getSearchKeywords} from '../lib/gallery/search-keywords.ts';

const fixture=[
 {keyword:'Art gallery in Karachi',category:'Karachi local SEO',target_page:'/',priority:'High'},
 {keyword:'S M Naqvi paintings',category:'Pakistani artists',target_page:'/artists',priority:'High'},
 {keyword:'Life Unframed Studio Seraai',category:'Exhibitions & events',target_page:'/events',priority:'High'},
 {keyword:'Oil paintings Pakistan',category:'Art mediums',target_page:'/collections',priority:'High'},
 {keyword:'Buy art in Karachi',category:'Art buying',target_page:'/collections',priority:'High'},
 {keyword:'Islamic calligraphy Pakistan',category:'Islamic calligraphy',target_page:'/collections',priority:'High'},
 {keyword:'Watercolour on Wasli',category:'Art mediums',target_page:'/collections',priority:'High'},
];
test('every configured destination is allowlisted; exact and partial phrases rank properly',()=>{
 for(const k of fixture){assert.ok(validKeyword(k));assert.equal(matchKeywords(k.keyword.toUpperCase()+'!',fixture)[0].keyword,k.keyword);assert.ok(Object.hasOwn(searchPages,k.target_page));}
 assert.equal(matchKeywords('art gallery in kar',fixture)[0].target_page,'/');
 assert.equal(matchKeywords('life unframed',fixture)[0].target_page,'/events');
 assert.equal(matchKeywords('zzzzzz',fixture).length,0);
 assert.equal(validKeyword({...fixture[0],target_page:'//external.invalid'}),false);
 assert.equal(keywordDestination(fixture[3]),'/collections?q=Oil%20paintings%20Pakistan');
});
test('catalog search preserves title and artist, expands relevant mediums and avoids mismatches',()=>{
 const oil={title:'Blue Evening',artist:'S. M. Naqvi',medium:'Oil',surface:'Canvas'};
 const calligraphy={title:'Bismillah',artist:'Chitra',medium:'Pen & Ink',style:'Calligraphy'};
 const miniature={title:'Untitled',artist:'Duaa Shah',medium:'Watercolor',surface:'Wasli'};
 assert.ok(artworkMatches(oil,'blue evening',fixture));
 assert.ok(artworkMatches(oil,'S M Naqvi',fixture));
 assert.ok(artworkMatches(oil,'Oil paintings Pakistan',fixture));
 assert.ok(!artworkMatches(calligraphy,'Oil paintings Pakistan',fixture));
 assert.ok(artworkMatches(calligraphy,'Islamic calligraphy Pakistan',fixture));
 assert.ok(artworkMatches({...calligraphy,title:'Untitled',style:'Caligraphy'},'Islamic calligraphy Pakistan',fixture));
 assert.ok(!artworkMatches(oil,'Islamic calligraphy Pakistan',fixture));
 assert.ok(artworkMatches(miniature,'Watercolour on Wasli',fixture));
 assert.ok(isBroadCollectionKeyword('Buy art in Karachi',fixture));
 assert.ok(!artworkMatches(oil,'no-such-artwork',fixture));
});
test('adapter reads all pages and only selects public keyword fields',async()=>{
 const original=globalThis.fetch;const rows=Array.from({length:410},(_,i)=>({...fixture[0],keyword:'Keyword '+i}));
 try{globalThis.fetch=async (url,init)=>{
  assert.equal(url.pathname,'/rest/v1/seo_keywords');assert.equal(url.searchParams.get('select'),'keyword,category,target_page,priority');
  assert.equal(init.headers.apikey,'sb_publishable_test');const n=Number(url.searchParams.get('offset'));
  return Response.json(rows.slice(n,n+Number(url.searchParams.get('limit'))));
 };assert.equal((await readSearchKeywords('https://example.test','sb_publishable_test')).length,410);
 globalThis.fetch=async()=>new Response(null,{status:503});await assert.rejects(()=>readSearchKeywords('https://example.test','sb_publishable_test'));
 assert.equal((await getSearchKeywords()).unavailable,true);
 }finally{globalThis.fetch=original;}
});
test('live Supabase keywords all match and resolve to configured internal pages',{skip:!process.env.SERAAI_SEARCH_PUBLIC_KEY},async()=>{
 const rows=await readSearchKeywords(process.env.SERAAI_SEARCH_URL,process.env.SERAAI_SEARCH_PUBLIC_KEY);
 assert.ok(rows.length>=220);assert.equal(new Set(rows.map(k=>k.keyword.trim().toLowerCase())).size,rows.length);
 for(const k of rows){assert.equal(matchKeywords(k.keyword,rows)[0].keyword,k.keyword);assert.ok(keywordDestination(k).startsWith(k.target_page));}
 const counts=rows.reduce((a,k)=>(a[k.target_page]=(a[k.target_page]||0)+1,a),{});
 for(const [path,min] of Object.entries({'/':62,'/artists':18,'/collections':118,'/events':22}))assert.ok(counts[path]>=min);
});
