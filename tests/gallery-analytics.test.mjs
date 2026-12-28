import test from 'node:test';
import assert from 'node:assert/strict';
process.env.NEXT_PUBLIC_SERAAI_GA_ID='G-E6NVK6E2MX';
const a=await import('../lib/gallery/analytics.ts');
test('only production public paths are measured; no preview, OS, private view, or arbitrary URL',()=>{
 for(const url of ['https://studioseraai.com/os','https://studioseraai.com/?view=inventory','https://studioseraai.vercel.app/','http://studioseraai.com/','https://studioseraai.com/api/gallery/inquire','https://studioseraai.com/artworks/person@example.com','https://studioseraai.com/artists/arbitrary-name'])assert.equal(a.pageContext(url),null,url);
 assert.equal(a.pageContext('https://www.studioseraai.com/').page_location,'https://studioseraai.com/');
 assert.equal(a.analyticsId('G-E6NVK6E2MX'),'G-E6NVK6E2MX');
 assert.equal(a.analyticsId('invalid'),undefined);
});
test('payload omits private query, message and referrer path; preserves only known source/medium',()=>{
 const p=a.pageContext('https://studioseraai.com/search?q=collector%40example.com&phone=123&subject=private&utm_source=instagram&utm_medium=social&utm_campaign=person#email','https://www.google.com/search?q=contact%40example.com');
 assert.equal(p.page_location,'https://studioseraai.com/search');
 assert.equal(p.page_referrer,'https://www.google.com/');
 assert.equal(p.campaign_source,'instagram');assert.equal(p.campaign_medium,'social');
 assert.ok(!JSON.stringify(p).includes('example.com'));assert.ok(!('utm_campaign' in p));
 assert.equal(a.pageContext('https://studioseraai.com/?utm_source=person%40example.com').campaign_source,undefined);
});
test('specific public page interest and click event types use fixed categories, not link text',()=>{
 assert.equal(a.pageEvent(a.pageContext('https://studioseraai.com/artworks/4237')),'view_artwork');
 assert.equal(a.pageEvent(a.pageContext('https://studioseraai.com/artists/a-q-arif-bd2a022f')),'view_artist');
 assert.equal(a.pageEvent(a.pageContext('https://studioseraai.com/events/98884d7c-d0ae-4584-ab9c-218daeec40a4')),'view_exhibition');
 assert.equal(a.linkEvent('https://wa.me/923001737224?text=private'),'whatsapp_click');
 assert.equal(a.linkEvent('tel:+923001737224'),'phone_click');
 assert.equal(a.linkEvent('https://maps.app.goo.gl/ZFB4s8X9CwBd1M7G8'),'directions_click');
 assert.equal(a.linkEvent('/search?q=private'),'gallery_search');
 assert.equal(a.linkEvent('https://wa.me.example.com/'),undefined);
 assert.equal(a.leadType('Artwork inquiry'),'artwork');assert.equal(a.leadType('private free text'),'other');
});
test('consent blocks tag and events; opt-in sends one page view per route and only safe lead data; opt-out stops collection',()=>{
 const saved=new Map();const scripts=[];const cookies=[];
 globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
 globalThis.document={referrer:'https://google.com/search?q=private',querySelector:()=>null,createElement:()=>({}),head:{appendChild:s=>scripts.push(s)},set cookie(v){cookies.push(v);}};
 globalThis.window={location:{href:'https://studioseraai.com/?name=private'}};
 try{
  assert.equal(a.syncAnalyticsPage(),false);assert.equal(scripts.length,0);
  a.setAnalyticsPreference(false);assert.equal(a.syncAnalyticsPage(),false);assert.equal(scripts.length,0);
  a.setAnalyticsPreference(true);assert.equal(a.syncAnalyticsPage(),true);assert.equal(scripts.length,1);
  const commands=()=>window.dataLayer.map(x=>Array.from(x));
  const count=name=>commands().filter(x=>x[0]==='event'&&x[1]===name).length;
  assert.equal(count('page_view'),1);
  assert.equal(commands().filter(x=>x[0]==='config').length,1);
  assert.equal(commands().find(x=>x[0]==='config')[2].send_page_view,false);
  a.syncAnalyticsPage();assert.equal(count('page_view'),1);assert.equal(scripts.length,1);
  window.location.href='https://studioseraai.com/artworks/4237';a.syncAnalyticsPage();
  assert.equal(count('page_view'),2);assert.equal(count('view_artwork'),1);
  window.location.href='https://studioseraai.com/contact?subject=private%40example.com';a.syncAnalyticsPage();
  a.trackGalleryEvent('generate_lead','Artwork inquiry');assert.equal(count('generate_lead'),1);
  a.trackGalleryEvent('whatsapp_click');assert.equal(count('whatsapp_click'),1);
  const lead=commands().find(x=>x[1]==='generate_lead')[2];assert.equal(lead.lead_type,'artwork');assert.equal(lead.page_location,'https://studioseraai.com/contact');
  assert.ok(!JSON.stringify(commands()).includes('private'));
  window.location.href='https://studioseraai.com/?view=inventory';assert.equal(a.syncAnalyticsPage(),false);
  a.trackGalleryEvent('generate_lead','Other');assert.equal(count('generate_lead'),1);
  assert.equal(window['ga-disable-G-E6NVK6E2MX'],true);
  window.location.href='https://studioseraai.com/contact';a.syncAnalyticsPage();
  a.setAnalyticsPreference(false);assert.equal(a.syncAnalyticsPage(),false);
  a.trackGalleryEvent('whatsapp_click');assert.equal(count('whatsapp_click'),1);assert.ok(cookies.length>0);
 }finally{delete globalThis.window;delete globalThis.document;delete globalThis.localStorage;}
});
test('does not install a duplicate Google tag when another integration is present',async()=>{
 const other=await import('../lib/gallery/analytics.ts?duplicate');
 globalThis.window={location:{href:'https://studioseraai.com/'},gtag:()=>{throw Error('must not be called');}};
 globalThis.document={referrer:'',querySelector:()=>null,head:{appendChild:()=>{throw Error('must not inject a duplicate');}}};
 globalThis.localStorage={getItem:()=> 'granted'};
 try{assert.equal(other.syncAnalyticsPage(),false);}finally{delete globalThis.window;delete globalThis.document;delete globalThis.localStorage;}
});

test('Metricool only measures clean public gallery URLs without sensitive referrers',()=>{
 for(const url of ['https://studioseraai.com/?view=inventory','https://studioseraai.com/contact','https://studioseraai.com/search','https://studioseraai.com/search?q=private','https://studioseraai.com/artworks/4237?email=x','https://studioseraai.com/os','https://studioseraai.com/visualizer','https://studioseraai.vercel.app/','https://studioseraai.com/#private'])assert.equal(a.metricoolPage(url),null,url);
 assert.equal(a.metricoolPage('https://studioseraai.com/artworks/4237','https://studioseraai.com/contact?email=secret'),null);
 assert.equal(a.metricoolPage('https://studioseraai.com/artworks/4237','https://studioseraai.com/search'),null);
 assert.equal(a.metricoolPage('https://studioseraai.com/artworks/4237','https://google.com/'),'https://studioseraai.com/artworks/4237');
});
test('Metricool requires current consent, deduplicates route views and stops future tracking after decline',()=>{
 const saved=new Map([['seraai-analytics-consent-v1','granted']]),scripts=[],hits=[];
 globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
 globalThis.window={location:{href:'https://studioseraai.com/'}};
 globalThis.document={referrer:'',createElement:()=>({remove(){}}),head:{appendChild:s=>scripts.push(s)}};
 try{
  assert.equal(a.analyticsPreference(),null);
  assert.equal(a.syncMetricoolPage(),false);assert.equal(scripts.length,0);
  a.setAnalyticsPreference(true);
  assert.equal(a.syncMetricoolPage(),true);assert.equal(scripts.length,1);
  window.beTracker={t:options=>hits.push(options)};
  scripts[0].onload();assert.equal(hits.length,1);
  a.syncMetricoolPage();assert.equal(hits.length,1);
  window.location.href='https://studioseraai.com/artworks/4237';a.syncMetricoolPage();assert.equal(hits.length,2);
  window.location.href='https://studioseraai.com/contact?artwork=4237';assert.equal(a.syncMetricoolPage(),false);assert.equal(hits.length,2);
  a.setAnalyticsPreference(false);a.stopMetricool(true);
  window.location.href='https://studioseraai.com/';assert.equal(a.syncMetricoolPage(),false);assert.equal(hits.length,2);
 }finally{a.stopMetricool(true);delete globalThis.window;delete globalThis.document;delete globalThis.localStorage;}
});

test('collector enquiry link events do not include artwork, message or email details',()=>{
 assert.equal(a.linkEvent('/contact?artwork=4237#contact-form'),'artwork_inquiry_click');
 assert.equal(a.linkEvent('/contact?artwork=4237&viewing=1'),'private_viewing_click');
 assert.equal(a.linkEvent('/contact?artwork=private'),undefined);
 assert.equal(a.linkEvent('mailto:studioseraai@gmail.com?subject=private&body=private'),'email_click');
 assert.equal(a.linkEvent('mailto:private@example.com'),undefined);
});

test('Google review clicks use an event name without collecting review text',()=>{
 assert.equal(a.linkEvent('https://search.google.com/local/writereview?placeid=ChIJm8-qqqE9sz4RWk5QPzNPpRI'),'review_click');
 assert.equal(a.linkEvent('https://search.google.com/local/writereview?placeid=another-gallery'),undefined);
 assert.equal(a.linkEvent('https://search.google.com.example.com/local/writereview?placeid=ChIJm8-qqqE9sz4RWk5QPzNPpRI'),undefined);
 assert.equal(a.pageEvent(a.pageContext('https://studioseraai.com/journal/buying-original-art-in-karachi')),'view_article');
});
