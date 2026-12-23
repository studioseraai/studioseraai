import Shell from '../gallery-components/shell';
import JournalIndex from './JournalIndex';
import {getJournal} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';

export const metadata={"title":"Pakistani Art, Culture & Collecting – Seraai Journal","description":"Explore Pakistani art, artists, materials, culture and collecting in the Seraai Journal.","alternates":{"canonical":"/journal"}};

export default async function Page(){
 const articles=await getJournal();return <Shell><JournalIndex articles={articles}/></Shell>;
}
