import Link from 'next/link';
import Shell from '../../gallery-components/shell';
import {Breadcrumbs,JsonLd,Discovery} from '../../gallery-components/SeoContent';
import {seoMetadata} from '../../../lib/gallery/seo-server';
import {articleSchema} from '../../../lib/gallery/seo';
const id='buying-original-art-in-karachi';
const title='A guide to buying original art in Karachi';
const summary='Practical advice for first-time collectors in Karachi: finding original Pakistani paintings, asking about authenticity and pricing, planning a private viewing and choosing art for your space.';
const cover='/gallery/studio-seraai-office-about.webp';
export const metadata=seoMetadata('/journal/'+id,title+' | Studio Seraai',summary,{image:cover,kind:'article'});
export default function Page(){return <Shell>
 <JsonLd data={articleSchema({id,title,summary,cover,category:'Art collecting'})}/>
 <section className="sg-light"><div className="sg-prose">
  <Breadcrumbs items={[{name:'Journal',path:'/journal'},{name:title,path:'/journal/'+id}]}/>
  <p className="sg-kicker">Art collecting · Karachi</p><h1>{title}</h1>
  <p>{summary}</p><img src={cover} alt="Framed original artworks and consultation seating at Studio Seraai in DHA Karachi" width={1200} height={800} style={{width:'100%',height:'auto'}}/>
  <h2>Start with the artwork, not the trend</h2><p>Explore different artists, mediums and styles before deciding what belongs in your collection. Consider how a work makes you feel, its dimensions and where you would live with it. A small original painting can be as personally meaningful as a large canvas.</p><p><Link href="/collections">Explore original Pakistani paintings and calligraphy</Link> or <Link href="/artists">browse by artist</Link>.</p>
  <h2>Ask about the details</h2><p>Before purchasing original art, ask the gallery about the artist, title, medium, surface, size, condition, provenance, current availability and price. Request the relevant authenticity documentation and clarify any framing, installation or delivery arrangements before confirming a purchase. Studio Seraai can discuss the Certificate of Authenticity with you.</p>
  <h2>See the artwork in person</h2><p>Online images are a useful starting point, but lighting, scale and texture often feel different in a gallery. If you have shortlisted an artwork, contact the gallery in advance so the team can confirm availability and arrange a viewing. Browse our <Link href="/events">exhibition archive</Link> to learn about past presentations.</p>
  <h2>Choose art for your space</h2><p>Bring a photograph and measurements of the wall you are considering. Compare the artwork's size with the surrounding furniture, lighting and viewing distance. Ask about Studio Seraai's art visualization consultation or private viewing options if you want help making a decision.</p>
  <h2>Visit Studio Seraai in Karachi</h2><p>Our gallery is located on the first floor at 40-C, Lane 4, Shahbaz Commercial, DHA Phase 6, Karachi. Regular hours are Monday to Saturday, 11 AM to 8 PM; Sunday is closed except for special exhibitions. If you are travelling from Clifton or elsewhere in Karachi, contact the gallery before your visit.</p><p><Link href="/contact">Get gallery details and directions</Link> or <Link href="/contact?viewing=1#contact-form">request a private viewing</Link>.</p>
 </div></section>
 <Discovery title="Continue exploring" description="Discover available artworks, meet the artists and ask the gallery about your selection." links={[{name:'Browse art',href:'/collections'},{name:'Meet the artists',href:'/artists'},{name:'Art collecting FAQs',href:'/faq'},{name:'Visit the gallery',href:'/contact'}]}/>
 </Shell>;}
