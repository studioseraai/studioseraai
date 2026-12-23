import {NextRequest,NextResponse} from 'next/server';
import {authorize} from './lib/platform/vercel';
export function proxy(request:NextRequest){
 const path=request.nextUrl.pathname;
 if(process.env.NODE_ENV==='development'&&path==='/_next/webpack-hmr')return NextResponse.next();
 const publicPage=/^\/q\/[A-Za-z0-9_-]{21}[AQgw]$/.test(path)||(path==='/'&&!request.nextUrl.searchParams.has('view'))||/^\/(collections|artworks|artists|events|about|contact|privacy|faq|journal|visualizer|search)(\/|$)/.test(path);
 const publicAsset=/^\/(gallery|fonts|brand)\//.test(path)||/^\/(favicon(?:\.[^/]+)?|robots\.txt|sitemap\.xml|manifest\.webmanifest)$/.test(path);
 const publicApi=path.startsWith('/api/gallery/');
 if(publicPage||publicAsset||publicApi)return NextResponse.next();
 if(process.env.VERCEL!=='1'&&!path.startsWith('/api/publication')&&!path.startsWith('/os/publishing'))return NextResponse.next();
 return authorize(request)||NextResponse.next();
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
