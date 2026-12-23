import type { Metadata } from 'next';
import './globals.css';
import './polish.css';
import './gallery-components/gallery.css';
import localFont from 'next/font/local';
const display = localFont({ src: '../public/fonts/cormorant-garamond.woff', variable: '--font-display', display: 'swap', weight: '300 700' });
const ui = localFont({ src: '../public/fonts/manrope.woff', variable: '--font-interface', display: 'swap', weight: '200 800' });
export const metadata: Metadata = { metadataBase: new URL('https://studioseraai.com'), title: 'Studio Seraai – Art Gallery in Karachi, Pakistan', applicationName: 'Studio Seraai', icons: { icon: '/favicon.svg' }, description: 'Discover original Pakistani paintings, contemporary art, renowned artists and exhibitions at Studio Seraai, DHA Karachi. Explore our curated collection.', openGraph: { type: 'website', siteName: 'Studio Seraai', locale: 'en_PK' }, twitter: { card: 'summary' } };
export default function RootLayout({ children }: {
    children: React.ReactNode;
}) { return <html lang="en" className={`${display.variable} ${ui.variable}`}><body><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({"@context":"https://schema.org","@type":"ArtGallery","@id":"https://studioseraai.com/#gallery","name":"Studio Seraai","url":"https://studioseraai.com","description":"Art gallery in Karachi featuring original Pakistani art, artists and exhibitions.","address":{"@type":"PostalAddress","streetAddress":"1st Floor, 40-C, Lane 4, Shahbaz Commercial, DHA Phase 6","addressLocality":"Karachi","addressRegion":"Sindh","addressCountry":"PK"},"sameAs":["https://www.instagram.com/studioseraai_/","https://www.pinterest.com/studioseraai/","https://x.com/studioseraai"]})}} />{children}</body></html>; }
