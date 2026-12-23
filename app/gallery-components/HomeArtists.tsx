import {artistHref} from '../../lib/gallery/seo';
import Link from 'next/link';
import Image from 'next/image';
import type {Artwork,ArtistProfile} from '../../lib/gallery/types';
import s from './HomeArtists.module.css';

const normalize=(name:string)=>name.trim().replace(/\s+/g,' ').toLowerCase();

export default function HomeArtists({artworks,artistProfiles=[]}:{artworks:Artwork[];artistProfiles?:ArtistProfile[]}) {
  const names=new Map(artworks.filter(a=>a.artist?.trim()&&normalize(a.artist)!=='zulfiqar ali').map(a=>[normalize(a.artist),a.artist.trim()]));
  const featured=new Set(artworks.filter(a=>a.featured&&a.artist?.trim()).map(a=>normalize(a.artist)));
  const seen=new Set<string>();
  const portraits=artistProfiles.filter(p=>{
    const key=normalize(p.name);
    if(!p.photoId||!names.has(key)||seen.has(key))return false;
    seen.add(key);
    return true;
  }).sort((a,b)=>Number(featured.has(normalize(b.name)))-Number(featured.has(normalize(a.name)))||a.name.localeCompare(b.name)).slice(0,3);
  return (
    <section className={s.section} id="featured-artists" aria-labelledby="home-artist-heading">
      <div className={s.canvas} data-portraits={portraits.length>0}>
        <div className={s.left} aria-hidden="true">
          <Image className={s.displayComposite} src="/gallery/studio-seraai-featured-artist-display.png"
            alt="" width={1187} height={1326} loading="lazy" decoding="async"
            sizes="(max-width: 680px) 75vw, (max-width: 1100px) 40vw, 30vw"/>
        </div>
        <div className={s.right}>
          <div className={s.rule} aria-hidden="true"/>
          <h2 className={s.eyebrow} id="home-artist-heading">Featured <em>Artists</em></h2>
          <p className={s.description}>Discover the creative minds behind our collection, from emerging voices to established masters, each bringing a distinctive perspective to the world of art.</p>
          <Link className={s.cta} href="/artists">Explore Our Artists <span aria-hidden="true">→</span></Link>
        </div>
        {portraits.length>0&&<div className={s.portraits} data-count={portraits.length} aria-label="Featured artist portraits">
          {portraits.map(p=><Link key={p.name} className={s.portrait} prefetch={false} href={artistHref(names.get(normalize(p.name))||p.name)} aria-label={'Explore artworks by '+p.name}>
            <Image src={'/api/gallery/image/'+encodeURIComponent(p.photoId)} alt={p.name} fill sizes="(max-width: 680px) 29vw, (max-width: 1100px) min(29vw, 190px), min(12vw, 235px)" loading="lazy"/>
          </Link>)}
        </div>}
      </div>
    </section>
  );
}
