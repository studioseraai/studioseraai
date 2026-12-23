import {staticPageMetadata} from '../../lib/gallery/seo-server';
import Shell from '../gallery-components/shell';
import JournalIndex from './JournalIndex';
import {getJournal} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';

export const metadata=staticPageMetadata('/journal');

export default async function Page(){
 const articles=await getJournal();return <Shell><JournalIndex articles={articles}/></Shell>;
}
