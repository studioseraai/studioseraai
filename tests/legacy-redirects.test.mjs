import test from 'node:test';
import assert from 'node:assert/strict';
import {legacyProducts,legacyArtistCategories} from '../lib/gallery/legacy-url-map.ts';
import {resolveLegacyUrl} from '../lib/gallery/legacy-redirects.ts';
const resolve=(path,search='')=>resolveLegacyUrl(path,new URLSearchParams(search));
const redirect=destination=>({kind:'redirect',destination});
test('all 557 published WordPress records have unique exact mappings',()=>{
 assert.equal(legacyProducts.length,557);
 for(const column of [0,1,2])assert.equal(new Set(legacyProducts.map(r=>r[column])).size,557);
 for(const [wpId,slug,id] of legacyProducts){
  const target=redirect('/artworks/'+id);
  assert.match(slug,/^[a-z0-9-]+$/);
  assert.deepEqual(resolve('/product/'+slug),target);
  assert.deepEqual(resolve('/product/'+slug+'/'),target);
  assert.deepEqual(resolve('/index.php/product/'+slug+'/'),target);
  assert.deepEqual(resolve('/','p='+wpId+'&post_type=product'),target);
  assert.deepEqual(resolve('/','product='+slug),target);
  assert.equal(resolve('/artworks/'+id),null);
 }
});
test('verified historical examples and distinct repeated titles remain distinct',()=>{
 assert.deepEqual(resolve('/product/akram-spaul-arched-blue-window'),redirect('/artworks/4075'));
 assert.deepEqual(resolve('/product/ali-abbas-darwesh'),redirect('/artworks/4077'));
 assert.deepEqual(resolve('/product/ali-abbas-darwesh-2'),redirect('/artworks/4078'));
 assert.deepEqual(resolve('/product/kiran-waseem-semi-nude-torso'),redirect('/artworks/4452'));
});
test('68 known artist categories resolve to canonical current artist pages',()=>{
 assert.equal(Object.keys(legacyArtistCategories).length,68);
 for(const [slug,path] of Object.entries(legacyArtistCategories)){
  assert.match(path,/^\/artists\/[a-z0-9-]+-[0-9a-f]{8}$/);
  assert.deepEqual(resolve('/product-category/'+slug),redirect(path));
  assert.deepEqual(resolve('/product-category/the-artists/'+slug+'/'),redirect(path));
  assert.equal(resolve(path),null);
 }
 assert.deepEqual(resolve('/product-category/iqbal-hussain'),redirect('/artists/iqbal-hussain-b8166479'));
});
test('equivalent public pages and old sitemap paths use one known destination',()=>{
 for(const [path,dest] of Object.entries({'/shop':'/collections','/the-artists':'/artists','/about-us':'/about','/contact-us':'/contact','/exhibitions':'/events','/privacy-policy':'/privacy','/sitemap_index.xml':'/sitemap.xml','/wp-sitemap.xml':'/sitemap.xml'})){
  assert.deepEqual(resolve(path),redirect(dest));assert.equal(resolve(dest),null);
 }
});
test('unmatched paths are real not-found, not unrelated redirects',()=>{
 for(const slug of ['amjad-hussain-village-landscape','sanat-male-figure-horse','three-horses','shafique-rana-calligraphy-2','iqbal-hussain-river-ravi-20','iqbal-hussain-river-ravi-19','shafique-rana-calligraphy-3','mashkoor-raza-sitting-female-nude','bin-qulander-calligraphy-17','ali-karimi-two-semi-nude-male-figures-2','unknown-legacy-slug']){
  assert.deepEqual(resolve('/product/'+slug),{kind:'not-found'});
 }
 for(const slug of ['misc','other','baqri','sanat','__proto__','constructor'])assert.deepEqual(resolve('/product-category/'+slug),{kind:'not-found'});
 assert.deepEqual(resolve('/','p=1774&post_type=product'),{kind:'not-found'});
});
test('modern URLs, private OS queries and API paths never enter legacy routing',()=>{
 for(const [path,query] of [['/',''],['/','view=inventory&p=1675'],['/os','p=1675'],['/collections','artist=Ali+Abbas'],['/api/gallery/search-keywords','p=1675'],['/api/publication','p=1675'],['/q/abc',''],['/journal',''],['/artists',''],['/sitemap.xml','']]){
  assert.equal(resolve(path,query),null);
 }
});

test('retired WooCommerce pagination never reaches the private workspace gate',()=>{
 assert.deepEqual(resolve('/shop/page/6/','filter_category=qaiser-iqbal,amina-rehman,abid-aslam'),{kind:'not-found'});
 assert.deepEqual(resolve('/shop/page/14/','filter_category=dilawar-mirza,maqbool-ahmed,abrar-ahmed'),{kind:'not-found'});
 assert.deepEqual(resolve('/index.php/shop/page/3/','filter_category=iqbal-hussain'),{kind:'not-found'});
 assert.deepEqual(resolve('/shop/page/2/'),{kind:'not-found'});
 assert.deepEqual(resolve('/shop/page/1/'),redirect('/collections'));
 assert.deepEqual(resolve('/shop/page/1/','filter_category=iqbal-hussain'),{kind:'not-found'});
 assert.deepEqual(resolve('/shop'),redirect('/collections'));
 assert.equal(resolve('/collections','page=3&filter_category=iqbal-hussain'),null);
 assert.equal(resolve('/os/shop/page/2/'),null);
});
