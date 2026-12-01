'use client';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {useEffect,useRef,useState} from 'react';
import {Menu,Search,X,ArrowUpRight,AtSign,Image as ImageIcon,UsersRound,Layers3,BookOpen,CircleHelp,Info,Mail} from 'lucide-react';
import nav from './FloatingNav.module.css';
import footer from './GlassFooter.module.css';
import WhatsAppConcierge from './WhatsAppConcierge';
const links=[['Artworks','/collections'],['Artists','/artists'],['Exhibitions','/events'],['Journal','/journal'],['FAQs','/faq'],['Our Story','/about'],['Contact','/contact']];
const primaryLinks=[{title:'ARTWORKS',href:'/collections',Icon:ImageIcon},{title:'ARTISTS',href:'/artists',Icon:UsersRound},{title:'EXHIBITIONS',href:'/events',Icon:Layers3},{title:'JOURNAL',href:'/journal',Icon:BookOpen},{title:'FAQS',href:'/faq',Icon:CircleHelp},{title:'ABOUT',href:'/about',Icon:Info},{title:'CONTACT US',href:'/contact',Icon:Mail}];
export default function Shell({children}:{children:React.ReactNode}){const pathname=usePathname();const dialog=useRef<HTMLDialogElement>(null);const [mode,setMode]=useState('menu');const [scrolled,setScrolled]=useState(false);useEffect(()=>{const sync=()=>setScrolled(window.scrollY>24);sync();window.addEventListener('scroll',sync,{passive:true});return()=>window.removeEventListener('scroll',sync);},[]);return <div className="sg wa"><a className="sg-skip" href="#gallery-main">Skip to content</a><div className={nav.shell}><div className={nav.wave} aria-hidden="true"/><header className={nav.header} data-scrolled={scrolled}>
<Link className={nav.brand} href="/" aria-label="Studio Seraai homepage"><img className={nav.brandLogo} src="/brand/studio-seraai-logo.png" alt="" aria-hidden="true"/></Link>
<nav className={nav.items} aria-label="Main navigation">
 {primaryLinks.map(({title,href,Icon})=>{const active=pathname===href||pathname.startsWith(href+'/')||(href==='/collections'&&pathname.startsWith('/artworks/'));return <Link className={nav.navLink} key={href} href={href} aria-current={pathname===href?'page':undefined} data-active={active}><Icon className={nav.linkIcon} aria-hidden="true"/><span>{title}</span></Link>})}
</nav>
<div className={nav.actions}>
 <button type="button" className={nav.iconButton} aria-label="Search artworks" onClick={()=>{setMode('search');dialog.current?.showModal();}}><Search aria-hidden="true"/></button>
 <button type="button" className={nav.iconButton+' '+nav.menuButton} aria-label="Open navigation" onClick={()=>{setMode('menu');dialog.current?.showModal();}}><Menu aria-hidden="true"/></button>
</div></header></div><dialog ref={dialog} aria-label={mode==='menu'?'Explore Studio Seraai':'Search the collection'} className="sg-dialog" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}}><button className="sg-icon sg-close" aria-label="Close navigation" onClick={()=>dialog.current?.close()}><X/></button>{mode==='menu'?<nav aria-label="Main navigation">{links.map(([label,url],i)=><Link key={url} href={url} onClick={()=>dialog.current?.close()}><small>0{i+1}</small>{label}<ArrowUpRight/></Link>)}<button className="sg-menu-search" onClick={()=>setMode('search')}><Search size={18}/>Search the collection</button></nav>:<form action="/collections"><label htmlFor="gallery-search">Find a work that speaks to you.</label><div className="sg-search"><input id="gallery-search" name="q" type="search" placeholder="Artwork, artist, medium…" required autoFocus/><button className="sg-icon" aria-label="Search"><Search/></button></div></form>}</dialog><main id="gallery-main">{children}</main><footer className={footer.shell} aria-label="Studio Seraai footer">
<div className={footer.wave} aria-hidden="true"/>
<div className={footer.glass}>
 <div className={footer.top}>
  <div className={footer.identity}>
   <Link href="/" className={footer.logo} aria-label="Studio Seraai home"><img className={footer.brandLogo} src="/brand/studio-seraai-logo.png" alt="" aria-hidden="true"/></Link>
   <p className={footer.tagline}>A Gallery Where Walls Breathe Art.</p>
  </div>
  <nav className={footer.links} aria-label="Footer navigation">{links.map(([label,url])=><Link key={url} href={url}>{label==='Our Story'?'About Us':label==='Contact'?'Contact Us':label}</Link>)}</nav>
 </div>
 <div className={footer.rule} aria-hidden="true"/>
 <div className={footer.lower}>
  <div className={footer.social} aria-label="Studio Seraai social media"><a href="https://www.instagram.com/studioseraai_/" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on Instagram"><svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5"/><circle cx="12" cy="12" r="4.3"/><circle cx="17.8" cy="6.3" r="1" fill="currentColor" stroke="none"/></svg></a><a href="https://www.youtube.com/channel/UC4sp_C-lEp9Iw82owk_uKaw" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on YouTube"><svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4"/><path d="m10 9 5 3-5 3z" fill="currentColor" stroke="none"/></svg></a><a href="https://www.pinterest.com/studioseraai/" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on Pinterest" ><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.64 19.31c-.05-.8-.01-1.77.2-2.64l1.29-5.45s-.33-.66-.33-1.63c0-1.53.89-2.67 1.99-2.67.94 0 1.4.7 1.4 1.55 0 .95-.6 2.36-.91 3.67-.26 1.1.55 2 1.64 2 1.96 0 3.47-2.07 3.47-5.06 0-2.65-1.9-4.5-4.63-4.5-3.15 0-5 2.36-5 4.8 0 .95.36 1.98.82 2.54.09.11.1.21.07.32l-.31 1.27c-.05.2-.16.24-.37.14-1.37-.64-2.23-2.65-2.23-4.27 0-3.47 2.52-6.66 7.27-6.66 3.82 0 6.79 2.72 6.79 6.36 0 3.8-2.4 6.86-5.72 6.86-1.12 0-2.17-.58-2.53-1.27l-.69 2.61c-.25.95-.91 2.14-1.35 2.87A10 10 0 1 0 12 2Z"/></svg></a><a href="https://www.threads.com/@studioseraai_" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on Threads"><AtSign size={24}/></a><a href="https://x.com/studioseraai" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on X" ><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-5-7.6L5.2 22H2l8.4-9.6L2.7 2h6.5l4.5 6.9L18.9 2ZM17.8 20h1.7L8.2 4H6.4Z"/></svg></a><a href="https://www.tiktok.com/@studioseraai" target="_blank" rel="noopener noreferrer" aria-label="Studio Seraai on TikTok" ><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 2h3a5.9 5.9 0 0 0 5 5v3a9 9 0 0 1-5-1.7V17a6 6 0 1 1-6-6c.4 0 .7 0 1 .1v3.2a3 3 0 1 0 2 2.7V2Z"/></svg></a></div>
  <div className={footer.legal}><span>© {new Date().getFullYear()} Studio Seraai. All rights reserved.</span><Link href="/privacy">Privacy Policy</Link></div>
 </div>
</div>
</footer><WhatsAppConcierge/></div>}
