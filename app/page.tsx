import {workspacePage} from '../lib/workspace-ui';
import Shell from './gallery-components/shell';
import {Home} from './gallery-components/views';
import {keywordPageMetadata,missingMetadata} from '../lib/gallery/seo-server';
import {Discovery} from './gallery-components/SeoContent';
import {getGallery} from '../lib/gallery/server';
export const dynamic='force-dynamic';
export async function generateMetadata({searchParams}:{searchParams:Promise<{view?:string}>}){return (await searchParams).view?missingMetadata('Workspace'):keywordPageMetadata('/');}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string}>}){const q=await searchParams;if(q.view){const {default:Studio}=await import('./studio');return <Studio initialPage={workspacePage(q.view)}/>;}const data=await getGallery();return <Shell><Home data={data} heroCopy={null}/><Discovery title="A contemporary art gallery in Karachi" description="Studio Seraai is a commercial fine art gallery in Shahbaz Commercial, DHA Phase 6, Karachi. Discover original Pakistani paintings and calligraphy by established and emerging artists, curated exhibitions and private art viewings." links={[{name:"Original paintings & artworks",href:"/collections"},{name:"Meet the artists",href:"/artists"},{name:"Art exhibitions in Karachi",href:"/events"},{name:"Art collecting journal",href:"/journal"},{name:"Guide to buying art in Karachi",href:"/journal/buying-original-art-in-karachi"},{name:"Frequently asked questions",href:"/faq"},{name:"Visit our gallery in DHA",href:"/contact"}]}/></Shell>;}
