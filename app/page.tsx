import {workspacePage} from '../lib/workspace-ui';
import {pageMetadata,GALLERY_SCHEMA,WEBSITE_SCHEMA} from '../lib/gallery/seo';
import JsonLd from './gallery-components/JsonLd';
import type {Metadata} from 'next';
import Shell from './gallery-components/shell';
import {Home} from './gallery-components/views';
import {getGallery} from '../lib/gallery/server';
export const dynamic='force-dynamic';
export async function generateMetadata({searchParams}:{searchParams:Promise<{view?:string}>}):Promise<Metadata>{
 const q=await searchParams;
 if(q.view)return {title:'SERAAI OS',robots:{index:false,follow:false}};
 return pageMetadata('/','Studio Seraai | Art Gallery in Karachi','Explore original Pakistani artworks, discover established and emerging artists, visit exhibitions and arrange a private viewing at Studio Seraai in DHA, Karachi.');
}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string}>}){const q=await searchParams;if(q.view){const {default:Studio}=await import('./studio');return <Studio initialPage={workspacePage(q.view)}/>;}const data=await getGallery();return <Shell><JsonLd data={GALLERY_SCHEMA}/><JsonLd data={WEBSITE_SCHEMA}/><Home data={data} heroCopy={null}/></Shell>;}
