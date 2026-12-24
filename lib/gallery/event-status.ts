import type {GalleryEvent} from './types';

export const LIFE_UNFRAMED_ID='98884d7c-d0ae-4584-ab9c-218daeec40a4';
const knownEnd:Record<string,string>={
 [LIFE_UNFRAMED_ID]:'2026-12-27T20:00:00+05:00',
 'sm-naqvi-november-2026':'2026-11-25T20:00:00+05:00',
 'safar-e-khayal-2026':'2026-09-09T20:00:00+05:00',
};
export function eventEnd(id:string){return knownEnd[id];}
export function eventStatus(event:GalleryEvent,now:number):'current'|'upcoming'|'past'{
 const start=Date.parse(event.starts_at);
 if(start>now)return 'upcoming';
 const end=knownEnd[event.id];
 if(end&&now<=Date.parse(end))return 'current';
 // A live feed can mark an exhibition current when it has no published end.
 if(!end&&event.category.toLowerCase()==='current exhibition')return 'current';
 return 'past';
}
export function orderExhibitions(events:GalleryEvent[],now:number){
 return [...events].sort((a,b)=>{
  const status=eventStatus(a,now),other=eventStatus(b,now);
  const rank={current:0,upcoming:1,past:2};
  return rank[status]-rank[other]||(status==='upcoming'?Date.parse(a.starts_at)-Date.parse(b.starts_at):Date.parse(b.starts_at)-Date.parse(a.starts_at));
 });
}
