import {staticPageMetadata} from '../../lib/gallery/seo-server';
import Shell from '../gallery-components/shell';
import JournalIndex from './JournalIndex';
import {Discovery} from '../gallery-components/SeoContent';
import {getJournal} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';

export const metadata=staticPageMetadata('/journal');

export default async function Page(){
 const articles=await getJournal();return <Shell><JournalIndex articles={articles}/><Discovery title="Art collecting in Karachi" description="Planning your first gallery visit or choosing original art for your home? Read our practical guide." links={[{name:'A guide to buying original art in Karachi',href:'/journal/buying-original-art-in-karachi'},{name:'Plan a gallery visit',href:'/contact'}]}/></Shell>;
}
