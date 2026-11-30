export type Artwork={id:number;title:string;artist:string;medium:string;style:string;theme:string;surface:string;size:string;status:string;width:string;height:string;dimensionUnit:string;year:string;description:string;featured:boolean;photos:{id:string;category:string}[]};
export type GalleryEvent={id:string;title:string;description:string;starts_at:string;venue:string;category:string};
export type ArtistProfile={name:string;city:string;photoId:string};
export type GalleryData={artworks:Artwork[];events:GalleryEvent[];artistProfiles?:ArtistProfile[];homepageContent?:{heroArtworkId:number|null;heroArtworkIds?:number[];collectionArtworkIds:number[]};unavailable?:boolean;now:number};


/** Display physical dimensions in cm and inches without modifying stored values. */
export function formatArtworkDimensions(art:Pick<Artwork,'width'|'height'|'dimensionUnit'|'size'>):string {
 let w=Number(art.width),h=Number(art.height);
 let unit=(art.dimensionUnit||'cm').trim().toLowerCase();
 if(!(Number.isFinite(w)&&Number.isFinite(h)&&w>0&&h>0)){
  const raw=art.size||'';
  const match=raw.trim().match(/^(\d+(?:\.\d+)?)\s*[x×]\s*(\d+(?:\.\d+)?)\s*(cm|centimet(?:er|re)s?|inches|inch|in|["″])$/i);
  if(!match)return raw;
  w=Number(match[1]);h=Number(match[2]);unit=match[3].toLowerCase();
  if(!(w>0&&h>0))return raw;
 }
 const isInches=/^(in|inch|inches|["″])$/.test(unit);
 const isCm=/^(cm|centimet(?:er|re)s?)$/.test(unit);
 if(!isCm&&!isInches)return `${w} × ${h} ${unit}`;
 const f=(n:number)=>String(Number(n.toFixed(2)));
 const cw=isInches?w*2.54:w,ch=isInches?h*2.54:h;
 const iw=isInches?w:w/2.54,ih=isInches?h:h/2.54;
 return `${f(cw)} × ${f(ch)} cm (${f(iw)} × ${f(ih)} inches)`;
}
