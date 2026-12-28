import {legacyProducts,legacyArtistCategories} from './legacy-url-map.ts';

const bySlug=new Map(legacyProducts.map(([,slug,id])=>[slug,'/artworks/'+id]));
const byId=new Map(legacyProducts.map(([wpId,,id])=>[String(wpId),'/artworks/'+id]));
const categories=new Map(Object.entries(legacyArtistCategories));
// WordPress normally strips punctuation in term slugs. These are equivalent
// aliases of the verified historical category names, not additional artists.
for(const [alias,source] of [['as-rind','a-s-rind'],['sm-naqvi','s-m-naqvi'],['aq-arif','a-q-arif'],['sa-noori','s-a-noori']]){
 const dest=categories.get(source);if(dest)categories.set(alias,dest);
}
const pages=new Map(Object.entries({
 '/shop':'/collections',
 '/the-artists':'/artists',
 '/about-us':'/about',
 '/contact-us':'/contact',
 '/exhibitions':'/events',
 '/privacy-policy':'/privacy',
 '/sitemap_index.xml':'/sitemap.xml',
 '/wp-sitemap.xml':'/sitemap.xml'
}));
export type LegacyResolution={kind:'redirect';destination:string}|{kind:'not-found'}|null;
const redirect=(destination:string|undefined):LegacyResolution=>destination?{kind:'redirect',destination}:{kind:'not-found'};

// Only public WordPress routes and query forms are handled. Never intercept
// authenticated workspace URLs, normal collection filters or API requests.
export function resolveLegacyUrl(pathname:string,params:URLSearchParams):LegacyResolution{
 const path=pathname.replace(/\/+$/,'')||'/';
 // Old WooCommerce pagination generated vast combinations of artist filters.
 // No equivalent historical page ordering survives the migration. An obsolete
 // filtered/paginated shop URL must not fall through to the private OS gate.
 const shopPage=path.match(/^\/(?:index\.php\/)?shop\/page\/([0-9]+)$/);
 if(shopPage){
  if(shopPage[1]==='1'&&!params.has('filter_category'))return redirect('/collections');
  return {kind:'not-found'};
 }
 const page=pages.get(path);
 if(page)return redirect(page);
 if(path==='/product-category/the-artists')return redirect('/artists');
 const product=path.match(/^\/(?:index\.php\/)?product\/([^/]+)$/);
 if(product)return redirect(bySlug.get(product[1]));
 const category=path.match(/^\/(?:index\.php\/)?product-category\/(?:the-artists\/)?([^/]+)$/);
 if(category)return redirect(categories.get(category[1]));
 if(/^\/(?:index\.php\/)?(?:product|product-category)(?:\/|$)/.test(path))return {kind:'not-found'};
 if(path==='/'||path==='/index.php'){
  if(params.has('view'))return null;
  const slug=params.get('product');
  if(slug!==null)return redirect(bySlug.get(slug));
  const id=params.get('p');
  if(id!==null&&/^\d+$/.test(id))return redirect(byId.get(id));
  if(params.get('post_type')==='product')return {kind:'not-found'};
 }
 return null;
}
