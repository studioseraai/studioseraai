import Shell from '../gallery-components/shell';
import JournalIndex from './JournalIndex';
import {getJournal} from '../../lib/gallery/cms';
export const dynamic='force-dynamic';

export const metadata={
 title:'The Seraai Journal — Studio Seraai',
 description:'An editorial space for art, ideas, artists, materials and culture at Studio Seraai.'
};

export default async function Page(){
 const articles=await getJournal();return <Shell><JournalIndex articles={articles}/></Shell>;
}
