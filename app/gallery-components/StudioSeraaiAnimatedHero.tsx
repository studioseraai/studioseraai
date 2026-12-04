'use client';

import Image, {getImageProps} from 'next/image';
import {useEffect, useMemo, useState, type CSSProperties} from 'react';
import Link from 'next/link';
import type {Artwork} from '../../lib/gallery/types';
import type {WordPressHero} from '../../lib/gallery/wordpress';
import styles from './StudioSeraaiAnimatedHero.module.css';

const HERO_ART_SIZES = '(max-width: 650px) 1px, (max-width: 1100px) 39vw, min(42vw, 54vh, 680px)';

type HeroSlide = {
  id: string;
  src: string;
  width: number;
  height: number;
};

const suppliedArtwork: HeroSlide = {
  id: 'seraai-reference-artwork',
  src: '/gallery/hero/v5-featured-art.webp',
  width: 686,
  height: 330,
};

function dimensions(art: Artwork) {
  let width = Number.parseFloat(art.width || '');
  let height = Number.parseFloat(art.height || '');
  let unit = (art.dimensionUnit || 'cm').trim().toLowerCase();
  if (!(width > 0 && height > 0)) {
    const match = (art.size || '').match(/(\d+(?:\.\d+)?)\s*(?:cm|mm|m|in|inch|inches)?\s*[x×]\s*(\d+(?:\.\d+)?)/i);
    if (match) {
      width = Number(match[1]);
      height = Number(match[2]);
      unit = (art.size || '').toLowerCase().match(/(inches|inch|in|mm|cm|m)/)?.[1] || 'cm';
    }
  }
  const scale = unit.startsWith('in') ? 2.54 : unit === 'mm' ? 0.1 : unit === 'm' ? 100 : 1;
  width *= scale;
  height *= scale;
  return {area: width > 0 && height > 0 ? width * height : 0, longest: Math.max(width, height)};
}

export default function StudioSeraaiAnimatedHero({artworks = [], heroArtworkId, heroArtworkIds}: {copy?: WordPressHero | null; artworks?: Artwork[]; heroArtworkId?: number; heroArtworkIds?: number[]}) {
  const slides = useMemo<HeroSlide[]>(() => {
    const ranked = artworks
      .filter(art => art.photos?.[0]?.id)
      .map(art => ({art, ...dimensions(art)}))
      .sort((a, b) => b.area - a.area || b.longest - a.longest);
    const large = ranked.filter(item => item.longest >= 100);
    const selected = (large.length ? large : ranked).slice(0, 5);
    const verifiedCandidates = selected
      .filter(({art}) => art.id !== 4478 && art.id !== 4636)
      .slice(0, 3)
      .map(({art}) => ({
        id: String(art.id),
        src: '/api/gallery/image/' + art.photos[0].id,
        width: 1200,
        height: 590,
      }));
    const chosenIds = heroArtworkIds?.length ? heroArtworkIds : heroArtworkId ? [heroArtworkId] : [];
    const chosenSlides = chosenIds
      .map(id => artworks.find(art => art.id === id && art.photos?.[0]?.id))
      .filter((art): art is Artwork => Boolean(art))
      .map(art => ({
        id: String(art.id),
        src: '/api/gallery/image/' + art.photos[0].id,
        width: 1200,
        height: 590,
      }));
    return Array.isArray(heroArtworkIds) ? chosenSlides : chosenSlides.length ? chosenSlides : [suppliedArtwork, ...verifiedCandidates];
  }, [artworks, heroArtworkId, heroArtworkIds]);

  const [active, setActive] = useState(0);
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
  const [paused, setPaused] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const current = slides[active % slides.length] || suppliedArtwork;
  const artworkRatio = imageRatios[current.id] || current.width / current.height;
  const [artReady, setArtReady] = useState(false);
  const [nextReadyId, setNextReadyId] = useState<string | null>(null);
  const nextSlide = slides[(active + 1) % slides.length];

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setMotionAllowed(!preference.matches);
    updatePreference();
    preference.addEventListener('change', updatePreference);
    return () => preference.removeEventListener('change', updatePreference);
  }, []);

  // Warm the exact responsive image variant before the next slide is shown.
  useEffect(() => {
    if (!artReady || !motionAllowed || slides.length < 2 || !nextSlide || !window.matchMedia('(min-width: 651px)').matches) return;
    let cancelled = false;
    const {props} = getImageProps({src:nextSlide.src,alt:'',width:nextSlide.width,height:nextSlide.height,sizes:HERO_ART_SIZES});
    const preload = new window.Image();
    preload.fetchPriority = 'low';
    preload.onload = () => {
      if (!cancelled) {
        setImageRatios(previous => ({...previous, [nextSlide.id]:preload.naturalWidth / preload.naturalHeight}));
        setNextReadyId(nextSlide.id);
      }
    };
    preload.sizes = props.sizes || HERO_ART_SIZES;
    preload.srcset = props.srcSet || '';
    preload.src = props.src;
    return () => {cancelled = true; preload.onload = null;};
  }, [artReady, motionAllowed, slides.length, nextSlide]);

  useEffect(() => {
    if (!motionAllowed || paused || slides.length < 2 || !artReady || nextReadyId !== nextSlide?.id) return;
    const timer = window.setTimeout(() => {
      setActive(index => (index + 1) % slides.length);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [motionAllowed, paused, slides.length, artReady, nextReadyId, nextSlide]);

  return <section className={styles.hero} aria-label="Studio Seraai — a contemporary art gallery">
    <div className={`${styles.room} ${styles.roomEmpty}`} aria-hidden="true">
      <div className={styles.wallPlane}>
        <Image className={styles.roomImage} src="/gallery/hero/v5-empty-wall.webp" width={1774} height={887} alt="" priority sizes="(max-width: 1100px) 1100px, 100vw" />
      </div>
      <div className={styles.floorPlane}>
        <Image className={styles.roomImage} src="/gallery/hero/v5-empty-wall.webp" width={1774} height={887} alt="" sizes="(max-width: 1100px) 1100px, 100vw" />
      </div>
    </div>

    <div className={styles.decor} aria-hidden="true">
      <div className={styles.sideTable}><Image className={styles.furnitureImage} src="/gallery/hero/v5-side-table.webp" width={1536} height={1024} alt="" sizes="(max-width: 650px) 1px, (max-width: 1100px) 22vw, 18vw" /></div>
      <div className={styles.mainTable}><Image className={styles.furnitureImage} src="/gallery/hero/v5-main-table.webp" width={1448} height={1086} alt="" sizes="(max-width: 650px) min(88vw, 390px), (max-width: 1100px) 47vw, min(51vw, 61vh)" loading="eager" fetchPriority="high" /></div>
      <Image className={styles.cube} src="/gallery/hero/v5-cube.webp" width={1312} height={1199} alt="" sizes="(max-width: 650px) 158px, (max-width: 1100px) 20vw, min(20vw, 31vh)" loading="eager" />
    </div>

    {slides.length>0&&<div
      className={styles.artStage}
      role="region"
      aria-label="Featured artwork"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.artFrame} key={current.id} style={{'--art-ratio': artworkRatio} as CSSProperties}>
        <Image src={current.src} alt="Featured artwork" width={current.width} height={current.height} sizes={HERO_ART_SIZES} className={styles.artImage} loading={active === 0 ? "eager" : "lazy"} fetchPriority={active === 0 ? "high" : "auto"} onLoad={event => {
          setArtReady(true);
          const {naturalWidth, naturalHeight} = event.currentTarget;
          const ratio = naturalWidth / naturalHeight;
          if (Number.isFinite(ratio) && ratio > 0) setImageRatios(previous => previous[current.id] === ratio ? previous : {...previous, [current.id]: ratio});
        }} />
      </div>
    </div>}

    <div className={styles.copy}>
      <p className={styles.eyebrow}>A GALLERY WHERE WALLS BREATHE ART.</p>
      <h1 className={styles.title}><span>Vision Meets</span><em>Collection</em></h1>
      <p className={styles.description}>Original artworks, thoughtfully selected to bring character, culture, and creativity to your space.</p>
      <Link className={styles.cta} href="/collections">Explore Collections <span aria-hidden="true">→</span></Link>
    </div>
  </section>;
}
