import {journalMetadata} from '../../../lib/gallery/seo';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getArticle} from '../../../lib/gallery/cms';
import CmsArticleView from '../CmsArticleView';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const a=await getArticle(slug);return a?journalMetadata(a):{title:'Article not found — Studio Seraai',robots:{index:false,follow:false}};}
export default async function Page({params}:Props){const {slug}=await params;const article=await getArticle(slug);if(!article)notFound();return <CmsArticleView article={article}/>;}
