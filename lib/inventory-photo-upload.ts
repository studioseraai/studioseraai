// Manual artwork inventory source limit. Vercel's multipart request limit
// is 4.5 MB; use a conservative output budget for larger originals.
export const INVENTORY_PHOTO_MAX_BYTES=10*1024*1024;
const DIRECT_UPLOAD_BYTES=4*1024*1024;
const OPTIMIZED_UPLOAD_BYTES=3.5*1024*1024;
const TYPES=['image/jpeg','image/png','image/webp'];
export function validateInventoryPhoto(file:Pick<File,'type'|'size'>):void{
 if(!TYPES.includes(file.type)||file.size<=0||file.size>INVENTORY_PHOTO_MAX_BYTES)
  throw Error('Choose JPG, PNG or WebP photographs up to 10 MB each.');
}
export async function prepareInventoryPhoto(file:File):Promise<{file:File;optimized:boolean}>{
 validateInventoryPhoto(file);
 if(file.size<=DIRECT_UPLOAD_BYTES)return {file,optimized:false};
 const bitmap=await createImageBitmap(file);
 try{
  if(bitmap.width*bitmap.height>80_000_000)throw Error('Photograph has too many pixels to process safely. Please resize it and retry.');
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  if(!ctx)throw Error('Image processing is unavailable in this browser.');
  // Preserve alpha for PNG/WebP, and retain JPEG for ordinary photographs.
  const type=file.type==='image/jpeg'?'image/jpeg':'image/webp';
  const extension=type==='image/jpeg'?'.jpg':'.webp';
  const filename=file.name.replace(/\.[^.]+$/,'')+extension;
  for(const maxSide of [4096,3200,2400,1800,1200]){
   const scale=Math.min(1,maxSide/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));
   canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   ctx.imageSmoothingQuality='high';
   ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   for(const quality of [.92,.85,.75,.65]){
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,type,quality));
    if(blob&&blob.type===type&&blob.size>0&&blob.size<=OPTIMIZED_UPLOAD_BYTES)
     return {file:new File([blob],filename,{type,lastModified:file.lastModified}),optimized:true};
   }
  }
  throw Error('Photograph could not be optimized for upload. Please export a smaller copy and retry.');
 }finally{bitmap.close();}
}
