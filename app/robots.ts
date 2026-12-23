import type {MetadataRoute} from 'next';
import {SITE_URL} from '../lib/gallery/seo';

// Only published gallery pages and their rendering assets are crawlable.
// This does not replace authentication on staff pages or API access controls.
export default function robots():MetadataRoute.Robots{
 return {rules:{userAgent:'*',disallow:'/',allow:['/$','/collections','/artists','/artworks/','/events','/journal','/about','/contact','/faq','/privacy','/gallery/','/brand/','/fonts/','/favicon.svg','/_next/','/api/gallery/image/','/api/gallery/exhibition-image','/robots.txt','/sitemap.xml']},sitemap:SITE_URL+'/sitemap.xml'};
}
