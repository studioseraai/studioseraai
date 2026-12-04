import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getArticle} from '../../../lib/gallery/cms';
import CmsArticleView from '../CmsArticleView';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const a=await getArticle(slug);return a?{title:a.title+' — Studio Seraai Journal',description:a.summary,openGraph:{title:a.title,description:a.summary,type:'article',...(a.cover?{images:[a.cover]}:{})}}:{title:'Article not found — Studio Seraai'};}
export default async function Page({params}:Props){const {slug}=await params;const article=await getArticle(slug);if(!article)notFound();return <CmsArticleView article={article}/>;}
