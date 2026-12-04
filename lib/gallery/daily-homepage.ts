import type {Artwork} from './types';
// Stable daily artist-first selection, reset at Karachi midnight. No inventory writes.
export function dailyHomepageSelection(artworks:Artwork[],now:number){
 const key=(name:string)=>String(name||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]+/gu,'');
 const groups=new Map<string,Artwork[]>();
 for(const art of artworks){const k=key(art.artist);if(!k||['sanat','blue','unknown','notrecorded','anonymous','unnamedartist'].includes(k)||!art.photos?.[0]?.id||String(art.status).trim().toLowerCase()!=='available')continue;const group=groups.get(k)||[];if(!group.some(a=>a.id===art.id))group.push(art);groups.set(k,group);}
 const hash=(value:string)=>{let h=2166136261;for(let i=0;i<value.length;i++)h=Math.imul(h^value.charCodeAt(i),16777619);return h>>>0;};
 const order=[...groups.keys()].sort((a,b)=>hash('seraai-artist-v1:'+a)-hash('seraai-artist-v1:'+b)||(a<b?-1:a>b?1:0));
 const day=Math.floor((now+5*3600000)/86400000);
 const count=Math.min(10,order.length);if(!count)return {heroIds:[],collectionIds:[]};
 const offset=((day*count)%order.length+order.length)%order.length;
 const ids=Array.from({length:count},(_,i)=>{const artist=order[(offset+i)%order.length];const works=groups.get(artist)!.sort((a,b)=>hash('seraai-work-v1:'+a.id)-hash('seraai-work-v1:'+b.id)||a.id-b.id);const index=((day+hash(artist))%works.length+works.length)%works.length;return works[index].id;});
 const heroCount=Math.min(5,Math.ceil(count/2));
 return {heroIds:ids.slice(0,heroCount),collectionIds:ids.slice(heroCount)};
}
