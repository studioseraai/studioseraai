import test from 'node:test';
import assert from 'node:assert/strict';
import {pageKeywords,pageSeo,artistNames,artistWorks,artistHref,artistSlug,resolveArtist,visualArtworkSchema,exhibitionSchema,gallerySchema,collectionSchema,breadcrumb,articleSchema,safeJson,artworkText,pathFor} from '../lib/gallery/seo.ts';
import {topics,topicMatches,topicWorks,topicPath} from '../lib/gallery/topics.ts';
const art={id:17,title:'Evening Light',artist:'Test Artist',medium:'Oil',surface:'Canvas',style:'Landscape',theme:'Nature',size:'20 x 24 inches',description:'A landscape',photos:[{id:'a4ea5b72-3df3-4aad-8f38-54d98b277755',category:'Front'}]};
test('page metadata uses only the mapped keywords and deduplicates',()=>{
 const rows=[{keyword:'Gallery Karachi',target_page:'/'},{keyword:'Gallery Karachi',target_page:'/'},{keyword:'Oil Paintings',target_page:'/collections'},{keyword:'Artists Karachi',target_page:'/artists'},{keyword:'Exhibition Karachi',target_page:'/events'}];
 assert.deepEqual(pageKeywords('/',rows),['Gallery Karachi']);
 assert.deepEqual(pageKeywords('/collections',rows),['Oil Paintings']);
 assert.deepEqual(pageKeywords('/artists',rows),['Artists Karachi']);
 assert.deepEqual(pageKeywords('/events',rows),['Exhibition Karachi']);
 assert.equal(new Set(Object.values(pageSeo).map(x=>x.title)).size,9);
});
test('canonical artist URLs preserve published spellings and exclude hidden directory names',()=>{
 assert.deepEqual(artistNames([art,{...art,artist:'Test Artist '},{...art,artist:'Zulfiqar Ali'}]),['Test Artist']);
 assert.equal(artistWorks([art,{...art,artist:'Test Artist '}],'Test Artist').length,2);
 assert.match(artistHref('Test Artist'),/^\/artists\/test-artist-[0-9a-f]{8}$/);
 assert.equal(resolveArtist(['A. Q. Arif'],artistSlug('A. Q. Arif')),'A. Q. Arif');
 assert.equal(resolveArtist(['A. Q. Arif'],'A.%20Q.%20Arif'),'A. Q. Arif');
 assert.equal(resolveArtist(['A. Q. Arif'],'A.%2520Q.%2520Arif'),'A. Q. Arif');
 assert.notEqual(artistSlug('A. Q. Arif'),artistSlug('A Q Arif'));
 assert.equal(artistHref('Zulfiqar Ali'),'/collections?artist=Zulfiqar%20Ali');
});
test('topic results use actual artwork metadata; no unrelated mediums',()=>{
 assert.equal(topics.length,10);
 const oil=topics.find(t=>t.slug==='oil-paintings');
 const landscape=topics.find(t=>t.slug==='landscape-paintings');
 const calligraphy=topics.find(t=>t.slug==='calligraphy');
 assert.equal(topicPath(oil),'/collections/topic/oil-paintings');
 assert.deepEqual(topicWorks(oil,[art,{...art,medium:'Acrylic'}]),[art]);
 assert.deepEqual(topicWorks(landscape,[art]),[art]);
 assert.equal(topicWorks(calligraphy,[art]).length,0);
 assert.equal(topicMatches(calligraphy,{...art,style:'Caligraphy',theme:''}),true);
});
test('collector-focused topic pages match recorded styles and themes without broad keyword matches',()=>{
 const cases=[['miniature-paintings','Miniature Painting',''],['figurative-art','Realism','Female figure'],['portrait-paintings','Realism','Portrait'],['still-life-paintings','Realism','Still Life']];
 for(const [slug,style,theme] of cases){const t=topics.find(t=>t.slug===slug);assert.ok(t);const match={...art,style,theme,title:'Untitled'};assert.equal(topicMatches(t,match),true);assert.equal(topicMatches(t,art),false);assert.deepEqual(topicWorks(t,[art,match]),[match]);}
 assert.equal(new Set(topics.map(t=>topicPath(t))).size,topics.length);
});
test('structured data contains verified publication facts, without fabricated prices or ratings',()=>{
 const a=visualArtworkSchema(art);assert.equal(a['@type'],'VisualArtwork');assert.equal(a.url,'https://studioseraai.com/artworks/17');assert.equal(a.creator.name,'Test Artist');assert.ok(a.image.includes('/api/gallery/image/'));assert.equal(a.offers,undefined);
 assert.ok(artworkText(art).includes('Oil'));
 const b=breadcrumb([{name:'Artworks',path:'/collections'},{name:art.title,path:pathFor('artworks',17)}]);assert.deepEqual(b.itemListElement.map(x=>x.position),[1,2,3]);
 const g=gallerySchema()['@graph'];assert.equal(g[0]['@type'],'ArtGallery');assert.equal(g[0].address.addressLocality,'Karachi');assert.equal(g[1]['@type'],'WebSite');
 const e=exhibitionSchema({id:'98884d7c-d0ae-4584-ab9c-218daeec40a4',title:'Life Unframed',starts_at:'2026-12-21T17:00:00+05:00',venue:'Studio Seraai, Karachi',description:'Group show'});assert.equal(e.endDate,'2026-12-27T20:00:00+05:00');assert.equal(e.offers,undefined);
 const article=articleSchema({id:'test-article',title:'Art Article',summary:'Summary',category:'Art',cover:'/gallery/hero.webp'});assert.equal(article['@type'],'Article');assert.equal(article.datePublished,undefined);
 assert.equal(collectionSchema('Artworks','/collections',[]).mainEntity,undefined);
 assert.ok(!safeJson({test:'</script>'}).includes('</script>'));
});
test('live production keyword feed includes the 220-keyword local SEO baseline without duplicates',{skip:!process.env.SEO_LIVE_TEST},async()=>{
 const res=await fetch('https://studioseraai.com/api/gallery/search-keywords');assert.ok(res.ok);
 const {keywords}=await res.json();
 const paths=['/','/artists','/collections','/events'];
 const baseline=[62,18,118,22];
 for(const [i,path] of paths.entries())assert.ok(pageKeywords(path,keywords).length>=baseline[i]);
 assert.equal(new Set(paths.flatMap(p=>pageKeywords(p,keywords)).map(k=>k.toLowerCase())).size,keywords.length);
 for(const [phrase,path] of [['art gallery in karachi','/'],['contemporary art gallery in karachi','/'],['art gallery in dha','/'],['commercial and contemporary art galleries in karachi','/'],['buy original paintings in karachi','/collections'],['art exhibitions in karachi','/events']]){
  assert.ok(keywords.some(k=>k.keyword.toLowerCase()===phrase&&k.target_page===path),phrase);
 }
});
