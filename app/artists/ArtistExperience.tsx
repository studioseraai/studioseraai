'use client';
import Link from 'next/link';
import Image from 'next/image';
import {useMemo, useState} from 'react';
import type {Artwork} from '../../lib/gallery/types';
import s from './ArtistExperience.module.css';

type ArtistEntry={name:string;works:Artwork[];photoId?:string};
const finishes=['champagne','gold','walnut','ivory','bronze','gold','ivory','walnut'];
export default function ArtistExperience({artists}:{artists:ArtistEntry[]}){
 const [query,setQuery]=useState('');
 const filteredArtists=useMemo(()=>{
  const term=query.trim().toLocaleLowerCase();
  return term?artists.filter(artist=>artist.name.toLocaleLowerCase().includes(term)):artists;
 },[artists,query]);
 return <div className={s.page}>
  <section className={s.directory} id="artist-directory" aria-labelledby="directory-heading">
   <div className={s.directoryHeading}><span aria-hidden="true"/><h1 id="directory-heading">Featured <em>Artists</em></h1><span aria-hidden="true"/></div>
   <p className={s.directoryIntro}>Discover the artists behind our collection, from emerging voices to established masters.</p>
   <div className={s.searchArea}>
    <label className={s.searchBox}>
     <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>
     <input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search artists by name" aria-label="Search artists by name"/>
     {query&&<button type="button" className={s.clearSearch} onClick={()=>setQuery('')} aria-label="Clear artist search">×</button>}
    </label>
    <p className={s.searchCount} aria-live="polite">{filteredArtists.length} {filteredArtists.length===1?'artist':'artists'}</p>
   </div>
   {artists.length>0&&filteredArtists.length>0?<>
    <div className={s.artistGrid} role="list" aria-label="All artists">
       {filteredArtists.map((artist,index)=><Link
        href={'/collections?artist='+encodeURIComponent(artist.name)}
        className={s.card}
        prefetch={false}
        data-finish={finishes[index%finishes.length]}
        key={artist.name}
        role="listitem"
        aria-label={'Explore artworks by '+artist.name}>
        {artist.photoId&&<Image className={s.artistPortrait} src={'/api/gallery/image/'+encodeURIComponent(artist.photoId)} alt="" fill sizes="(max-width: 700px) 45vw, (max-width: 1500px) 22vw, 320px" loading={index<4?'eager':'lazy'}/>}
        {artist.photoId&&<span className={s.portraitShade} aria-hidden="true"/>}
        <span className={s.paper} aria-hidden="true"/>
        <span className={s.artistName}>{artist.name}</span>
        <span className={s.cardMark} aria-hidden="true"/>
        <span className={s.cardHover} aria-hidden="true">EXPLORE ARTWORKS ↗</span>
       </Link>)}
    </div>
    <p className={s.notice}>Select an artist to discover their collection.</p>
    <Link className={s.explore} href="/collections">EXPLORE THE COLLECTION <span aria-hidden="true">→</span></Link>
   </>:artists.length===0?<div className={s.empty}>
     <h3>Our artist collection is being curated.</h3>
     <p>Discover the artworks currently available in the gallery.</p>
     <Link href="/collections">EXPLORE ARTWORKS <span aria-hidden="true">→</span></Link>
    </div>:<div className={s.noResults} role="status">
      <h3>No artists found</h3>
      <p>Try another name or clear your search.</p>
      <button type="button" onClick={()=>setQuery('')}>CLEAR SEARCH</button>
    </div>}
  </section>
 </div>;
}
