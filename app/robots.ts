import type {MetadataRoute} from 'next';
import {SITE} from '../lib/gallery/seo';
export default function robots():MetadataRoute.Robots{
 return {rules:{userAgent:'*',allow:['/','/api/gallery/image/','/api/gallery/exhibition-image','/_next/image'],disallow:['/api/','/os','/*?view=']},sitemap:SITE+'/sitemap.xml'};
}
