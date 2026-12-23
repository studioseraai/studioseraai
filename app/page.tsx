import {workspacePage} from '../lib/workspace-ui';
import Shell from './gallery-components/shell';
import {Home} from './gallery-components/views';
import {keywordPageMetadata,missingMetadata} from '../lib/gallery/seo-server';
import {Discovery} from './gallery-components/SeoContent';
import {getGallery} from '../lib/gallery/server';
export const dynamic='force-dynamic';
export async function generateMetadata({searchParams}:{searchParams:Promise<{view?:string}>}){return (await searchParams).view?missingMetadata('Workspace'):keywordPageMetadata('/');}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string}>}){const q=await searchParams;if(q.view){const {default:Studio}=await import('./studio');return <Studio initialPage={workspacePage(q.view)}/>;}const data=await getGallery();return <Shell><Home data={data} heroCopy={null}/><Discovery title="Explore original art at Studio Seraai" description="Studio Seraai is an art gallery in Shahbaz Commercial, DHA Phase 6, Karachi. Explore original paintings and calligraphy, discover artists, revisit exhibitions, or contact the gallery to arrange a private viewing." links={[{name:"Browse artworks",href:"/collections"},{name:"Meet the artists",href:"/artists"},{name:"Art exhibitions in Karachi",href:"/events"},{name:"Art collecting journal",href:"/journal"},{name:"Frequently asked questions",href:"/faq"},{name:"Visit the gallery",href:"/contact"}]}/></Shell>;}
