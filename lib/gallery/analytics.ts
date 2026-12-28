// Only public gallery routes; do not send query strings, free-text search,
// contact details, message content, private routes, or unpublished data.
const hosts=new Set(['studioseraai.com','www.studioseraai.com']);
const staticPages:Record<string,string>={
 '/':'Homepage','/collections':'Artworks','/artists':'Artists','/events':'Exhibitions',
 '/journal':'Journal','/about':'About','/faq':'FAQ','/contact':'Contact',
 '/search':'Search','/privacy':'Privacy','/visualizer':'Visualizer'
};
const publicOrigin='https://studioseraai.com';
const campaignSources=new Set(['google','bing','instagram','facebook','whatsapp','pinterest','youtube','tiktok','threads','x','twitter','email','newsletter','direct']);
const campaignMedia=new Set(['organic','social','referral','email','cpc','ppc','paid_social','qr','print']);
export type PageContext={page_location:string;page_title:string;page_referrer:string;page_type:string;content_id?:string;campaign_source?:string;campaign_medium?:string};
export type GalleryEvent='whatsapp_click'|'phone_click'|'email_click'|'artwork_inquiry_click'|'private_viewing_click'|'review_click'|'directions_click'|'gallery_search'|'generate_lead';
const previousConsentKey='seraai-analytics-consent-v1';
export const consentKey='seraai-analytics-consent-v2';
export const analyticsId=(value:string|undefined)=>value&&/^G-[A-Z0-9]{8,15}$/.test(value)?value:undefined;
function referenceOrigin(raw:string){
 try{const u=new URL(raw);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.origin+'/':'';}catch{return '';}
}
export function pageContext(raw:string,referrer=''):PageContext|null{
 let u:URL;
 try{u=new URL(raw);}catch{return null;}
 if(!hosts.has(u.hostname)||u.protocol!=='https:'||u.username||u.password||u.searchParams.has('view'))return null;
 const path=u.pathname.replace(/\/$/,'')||'/';
 let type=staticPages[path],contentId:string|undefined;
 if(!type){
  const match=/^\/(artworks|artists|events|journal)\/([a-zA-Z0-9-]{1,100})$/.exec(path);
  if(match){
   const [,section,id]=match;
   if(section==='artworks'&&!/^\d+$/.test(id))return null;
   if(section==='artists'&&!/^[a-z0-9-]+-[0-9a-f]{8}$/.test(id))return null;
   type=({artworks:'Artwork',artists:'Artist',events:'Exhibition',journal:'Article'} as Record<string,string>)[section];
   contentId=id;
  }else if(/^\/collections\/topic\/(oil-paintings|acrylic-paintings|watercolour-art|abstract-art|calligraphy|landscape-paintings)$/.test(path)){
   type='Collection topic';contentId=path.split('/').pop();
  }else return null;
 }
 const source=(u.searchParams.get('utm_source')||'').toLowerCase(),medium=(u.searchParams.get('utm_medium')||'').toLowerCase();
 return {page_location:publicOrigin+path,page_title:type+' | Studio Seraai',page_referrer:referenceOrigin(referrer),page_type:type.toLowerCase().replace(/ /g,'_'),...(contentId?{content_id:contentId}:{}),...(campaignSources.has(source)?{campaign_source:source}:{}),...(campaignMedia.has(medium)?{campaign_medium:medium}:{})};
}
export function pageEvent(p:PageContext){
 return ({artwork:'view_artwork',artist:'view_artist',exhibition:'view_exhibition',article:'view_article',collection_topic:'view_collection',search:'view_search'} as Record<string,string>)[p.page_type];
}
export function linkEvent(raw:string):GalleryEvent|undefined{
 if(raw.startsWith('tel:'))return 'phone_click';
 if(/^mailto:studioseraai@gmail\.com(?:\?|$)/i.test(raw))return 'email_click';
 try{
  const u=new URL(raw,publicOrigin);
  if(['https:','http:'].includes(u.protocol)){
   if(['wa.me','api.whatsapp.com','www.whatsapp.com','web.whatsapp.com','whatsapp.com'].includes(u.hostname))return 'whatsapp_click';
   if(u.hostname==='search.google.com'&&u.pathname==='/local/writereview'&&u.searchParams.get('placeid')==='ChIJm8-qqqE9sz4RWk5QPzNPpRI')return 'review_click';
   if(u.hostname==='maps.app.goo.gl'||u.hostname==='maps.google.com'||(u.hostname==='www.google.com'&&u.pathname.startsWith('/maps')))return 'directions_click';
   if(hosts.has(u.hostname)&&u.pathname==='/search')return 'gallery_search';
   if(hosts.has(u.hostname)&&u.pathname==='/contact'){
    if(u.searchParams.get('viewing')==='1')return 'private_viewing_click';
    if(/^\d+$/.test(u.searchParams.get('artwork')||''))return 'artwork_inquiry_click';
   }
  }
 }catch{}
 return undefined;
}
export function leadType(subject:string){
 return ({'General inquiry':'general','Private viewing':'private_viewing','Artwork inquiry':'artwork','Collaboration':'collaboration','Artist portfolio':'artist_portfolio','Other':'other'} as Record<string,string>)[subject]||'other';
}
export type TagCommand=(...args:unknown[])=>void;
type TagWindow=Window&{dataLayer?:unknown[];gtag?:TagCommand;[key:`ga-disable-${string}`]:boolean|undefined};
let ownsTag=false,active=false,previousPage='';
const measurement=analyticsId(process.env.NEXT_PUBLIC_SERAAI_GA_ID);
const disableKey=measurement?`ga-disable-${measurement}` as const:undefined;
const deny={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'};
const grant={...deny,analytics_storage:'granted'};
function current(){return typeof window==='undefined'?null:pageContext(window.location.href,document.referrer);}
function tagWindow(){return window as unknown as TagWindow;}
export function analyticsAvailable(){return !!current();}
export function readAnalyticsPreference():boolean|null{
 try{const v=localStorage.getItem(consentKey);return v==='granted'?true:v==='denied'||localStorage.getItem(previousConsentKey)==='denied'?false:null;}catch{return null;}
}
let temporaryPreference:boolean|null=null;
export function analyticsPreference(){try{const value=localStorage.getItem(consentKey);return value==='granted'?true:value==='denied'||localStorage.getItem(previousConsentKey)==='denied'?false:temporaryPreference;}catch{return temporaryPreference;}}
export function setAnalyticsPreference(value:boolean){
 try{localStorage.setItem(consentKey,value?'granted':'denied');temporaryPreference=null;}catch{temporaryPreference=value;}
 if(!value)stopAnalytics(true);
}
function clearAnalyticsCookies(){
 if(!measurement)return;
 const names=['_ga','_ga_'+measurement.slice(2)];
 for(const name of names){
  document.cookie=name+'=; Max-Age=0; path=/; Secure; SameSite=Lax';
  document.cookie=name+'=; Max-Age=0; path=/; domain=studioseraai.com; Secure; SameSite=Lax';
 }
}
export function stopAnalytics(revoke=false){
 if(typeof window==='undefined')return;
 active=false;
 if(ownsTag&&disableKey){
  const w=tagWindow();w[disableKey]=true;
  if(revoke){try{w.gtag?.('consent','update',deny);clearAnalyticsCookies();}catch{}previousPage='';}
 }
}
function ensureTag(p:PageContext){
 if(!measurement||!disableKey)return false;
 const w=tagWindow();
 if(!ownsTag){
  // Avoid installing a second Google tag if another integration injected one.
  if(w.gtag||document.querySelector('script[src*="googletagmanager.com/gtag/js"],script[src*="googletagmanager.com/gtm.js"]'))return false;
  w.dataLayer=w.dataLayer||[];
  w.gtag=function(){w.dataLayer!.push(arguments);};
  ownsTag=true;
  w[disableKey]=false;
  w.gtag('consent','default',grant);
  w.gtag('js',new Date());
  w.gtag('config',measurement,{...p,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_flags:'SameSite=Lax;Secure'});
  const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(measurement);script.referrerPolicy='origin';document.head.appendChild(script);
 }else{
  w[disableKey]=false;
  w.gtag?.('consent','update',grant);
 }
 active=true;
 return true;
}
export function syncAnalyticsPage(){
 const page=current();
 if(analyticsPreference()!==true||!page){stopAnalytics();return false;}
 try{
 if(!ensureTag(page))return false;
 const w=tagWindow();
 const referrer=previousPage&&previousPage!==page.page_location?previousPage:page.page_referrer;
 const params={...page,content_id:page.content_id||'',page_referrer:referrer};
 w.gtag?.('set',params);
 if(previousPage!==page.page_location){
  w.gtag?.('event','page_view',params);
  const event=pageEvent(page);if(event)w.gtag?.('event',event,params);
  previousPage=page.page_location;
 }
 return true;
 }catch{stopAnalytics();return false;}
}
export function trackGalleryEvent(event:GalleryEvent,subject?:string){
 const page=current();
 if(!active||analyticsPreference()!==true||!page)return;
 const params={...page,content_id:page.content_id||'',page_referrer:previousPage===page.page_location?page.page_referrer:previousPage||page.page_referrer,...(event==='generate_lead'?{lead_type:leadType(subject||'')}: {})};
 try{tagWindow().gtag?.('event',event,params);}catch{/* Analytics must not interfere with inquiries or navigation. */}
}

 // Metricool records the actual page URL, unlike our sanitized GA4 events.
 // Never invoke it for query strings, hashes, search, forms, or private routes.
 const metricoolHash='c6435c23b3719037df12985ac0f3b946';
 type MetricoolWindow=Window&{beTracker?:{t:(options:{hash:string})=>void}};
 let metricoolScript:HTMLScriptElement|null=null,metricoolLastPage='';
 export function metricoolPage(raw:string,referrer=''):string|null{
  try{
   const url=new URL(raw),page=pageContext(raw);
   if(!page||url.search||url.hash||['contact','search','visualizer','privacy'].includes(page.page_type))return null;
   if(referrer){
    const ref=new URL(referrer);
    if(ref.search||ref.hash||ref.username||ref.password)return null;
    if(hosts.has(ref.hostname)){
     const previous=pageContext(referrer);
     if(!previous||['contact','search','visualizer'].includes(previous.page_type))return null;
    }
   }
   return page.page_location;
  }catch{return null;}
 }
 export function stopMetricool(revoke=false){
  if(metricoolScript){metricoolScript.onload=null;metricoolScript.onerror=null;metricoolScript.remove();metricoolScript=null;}
  if(revoke)metricoolLastPage='';
 }
 export function syncMetricoolPage(){
  if(typeof window==='undefined')return false;
  const page=()=>analyticsPreference()===true?metricoolPage(window.location.href,document.referrer):null;
  const w=window as MetricoolWindow;
  const send=()=>{
   const target=page();
   if(!target||target===metricoolLastPage||!w.beTracker?.t)return false;
   try{w.beTracker.t({hash:metricoolHash});metricoolLastPage=target;return true;}catch{return false;}
  };
  if(!page()){stopMetricool(true);return false;}
  if(w.beTracker?.t)return send();
  if(metricoolScript)return false;
  try{
   const script=document.createElement('script');
   metricoolScript=script;
   script.async=true;
   script.src='https://tracker.metricool.com/resources/be.js';
   script.referrerPolicy='origin';
   script.onload=()=>{stopMetricool();send();};
   script.onerror=()=>stopMetricool();
   document.head.appendChild(script);
   return true;
  }catch{stopMetricool();return false;}
 }
