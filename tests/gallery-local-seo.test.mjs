import test from 'node:test';
import assert from 'node:assert/strict';
import {gallerySchema,galleryFacts,articleSchema} from '../lib/gallery/seo.ts';
test('local entity identity uses the verified public listing without invented reviews',()=>{
 const gallery=gallerySchema()['@graph'].find(x=>x['@type']==='ArtGallery');
 assert.equal(gallery.hasMap,'https://www.google.com/maps?cid=1343567145364115034');
 assert.equal(gallery.geo.latitude,24.7947103);
 assert.equal(gallery.geo.longitude,67.0493395);
 assert.equal(gallery.address.addressLocality,'Karachi');
 assert.ok(gallery.sameAs.includes(galleryFacts.profile));
 assert.ok(!('aggregateRating' in gallery));
 assert.equal(new URL(galleryFacts.review).searchParams.get('placeid'),'ChIJm8-qqqE9sz4RWk5QPzNPpRI');
});
test('guide has one canonical article URL and publisher',()=>{
 const article=articleSchema({id:'buying-original-art-in-karachi',title:'A guide to buying original art in Karachi',summary:'Collecting guide',cover:'/gallery/studio-seraai-office-about.webp',category:'Art collecting'});
 assert.equal(article.url,'https://studioseraai.com/journal/buying-original-art-in-karachi');
 assert.equal(article.publisher['@id'],'https://studioseraai.com/#gallery');
});
