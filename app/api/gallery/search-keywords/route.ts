import {getSearchKeywords} from '../../../../lib/gallery/search-keywords';
export const dynamic='force-dynamic';
export async function GET(){
 const result=await getSearchKeywords();
 return Response.json(result,{status:result.unavailable?503:200,headers:{'Cache-Control':result.unavailable?'no-store':'public, max-age=60, s-maxage=300, stale-while-revalidate=60'}});
}
