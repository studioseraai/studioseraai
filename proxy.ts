import {NextRequest,NextResponse} from 'next/server';
import {authorize} from './lib/platform/vercel';

// Temporary public-site maintenance window, ends automatically (Pakistan time).
const publicMaintenanceUntil = Date.parse('2026-12-03T16:00:00+05:00');
const maintenanceHtml = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>503 — Service Temporarily Unavailable</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fafafa;color:#171717;font:16px/1.65 system-ui,sans-serif;padding:32px}main{max-width:550px;width:100%}small{letter-spacing:.22em;text-transform:uppercase;color:#666}h1{font-size:clamp(30px,6vw,46px);line-height:1.15;letter-spacing:-.04em;margin:18px 0}p{color:#555}hr{border:0;border-top:1px solid #ddd;margin:28px 0}footer{font-size:12px;color:#777;letter-spacing:.12em}</style></head><body><main><small>HTTP ERROR 503</small><h1>Service temporarily unavailable.</h1><p>The website is currently unavailable while our technical team works on the server. Please check back shortly.</p><p>We apologise for the inconvenience.</p><hr><footer>STUDIO SERAAI</footer></main></body></html>`;

export function proxy(request:NextRequest){
 const path=request.nextUrl.pathname;
 if(process.env.NODE_ENV==='development'&&path==='/_next/webpack-hmr')return NextResponse.next();
 const publicPage=(path==='/'&&!request.nextUrl.searchParams.has('view'))||/^\/(collections|artworks|artists|events|about|contact|privacy|faq|journal|visualizer)(\/|$)/.test(path);
 const host=(request.headers.get('host')||request.nextUrl.hostname).split(':')[0].toLowerCase();
 if(publicPage&&(host==='studioseraai.com'||host==='www.studioseraai.com')&&Date.now()<publicMaintenanceUntil){
  return new NextResponse(request.method==='HEAD'?null:maintenanceHtml,{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store, max-age=0','Retry-After':new Date(publicMaintenanceUntil).toUTCString(),'X-Robots-Tag':'noindex'}});
 }
 const publicAsset=/^\/(gallery|fonts|brand)\//.test(path)||/^\/(favicon(?:\.[^/]+)?|robots\.txt|sitemap\.xml|manifest\.webmanifest)$/.test(path);
 const publicApi=path.startsWith('/api/gallery/');
 if(publicPage||publicAsset||publicApi)return NextResponse.next();
 if(process.env.VERCEL!=='1'&&!path.startsWith('/api/publication')&&!path.startsWith('/os/publishing'))return NextResponse.next();
 return authorize(request)||NextResponse.next();
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
