import {pageMetadata} from '../../lib/gallery/seo';
import Shell from '../gallery-components/shell';
import JournalIndex from './JournalIndex';
import {getJournal} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';

export const metadata=pageMetadata("/journal","Art Journal & Collecting Insights | Studio Seraai","Read Studio Seraai’s editorial features on art, artists, culture, authenticity and collecting original artworks.");

export default async function Page(){
 const articles=await getJournal();return <Shell><JournalIndex articles={articles}/></Shell>;
}
