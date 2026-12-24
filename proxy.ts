import {NextRequest,NextResponse} from 'next/server';
import {authorize} from './lib/platform/vercel';
import {resolveLegacyUrl} from './lib/gallery/legacy-redirects';
export function proxy(request:NextRequest){
 const path=request.nextUrl.pathname;
 if(process.env.NODE_ENV==='development'&&path==='/_next/webpack-hmr')return NextResponse.next();
 // Resolve verified old public WordPress URLs before the private OS auth gate.
 if(request.method==='GET'||request.method==='HEAD'){
  const legacy=resolveLegacyUrl(path,request.nextUrl.searchParams);
  if(legacy?.kind==='redirect')return NextResponse.redirect(new URL(legacy.destination,'https://studioseraai.com'),301);
  if(legacy?.kind==='not-found')return new NextResponse(request.method==='HEAD'?null:'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Page not found | Studio Seraai</title></head><body><h1>Page not found</h1><p>This old page has no verified replacement.</p><p><a href="/collections">Browse our artwork collection</a></p></body></html>',{status:404,headers:{'Content-Type':'text/html; charset=utf-8','X-Robots-Tag':'noindex'}});
 }
 const publicPage=/^\/q\/[A-Za-z0-9_-]{21}[AQgw]$/.test(path)||(path==='/'&&!request.nextUrl.searchParams.has('view'))||/^\/(collections|artworks|artists|events|about|contact|privacy|faq|journal|visualizer|search)(\/|$)/.test(path);
 const publicAsset=/^\/(gallery|fonts|brand)\//.test(path)||/^\/(favicon(?:\.[^/]+)?|robots\.txt|sitemap\.xml|manifest\.webmanifest)$/.test(path);
 const publicApi=path.startsWith('/api/gallery/');
 if(publicPage||publicAsset||publicApi)return NextResponse.next();
 if(process.env.VERCEL!=='1'&&!path.startsWith('/api/publication')&&!path.startsWith('/os/publishing'))return NextResponse.next();
 return authorize(request)||NextResponse.next();
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
