import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getArticle} from '../../../lib/gallery/cms';
import {seoMetadata,missingMetadata} from '../../../lib/gallery/seo-server';
import {pathFor} from '../../../lib/gallery/seo';
import CmsArticleView from '../CmsArticleView';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {slug}=await params;const a=await getArticle(slug);return a?seoMetadata(pathFor('journal',slug),a.title+' | Studio Seraai Journal',a.summary,{image:a.cover||undefined,kind:'article'}):missingMetadata('Article not found');}
export default async function Page({params}:Props){const {slug}=await params;const article=await getArticle(slug);if(!article)notFound();return <CmsArticleView article={article}/>;}
