import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {supabase} from '../../../lib/supabase';
type Props={params:Promise<{slug:string}>};
async function getArticle(slug:string){
 if(!supabase)return null;
 const {data}=await supabase.from('articles').select('id,slug,title,dek,body,category,published_at,updated_at,language,canonical_url,article_sources(source_name,source_url)').eq('slug',slug).eq('status','published').maybeSingle();
 return data;
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {slug}=await params;const a=await getArticle(slug);
 if(!a)return {title:'Article not found'};
 return {title:a.title,description:a.dek||undefined,alternates:{canonical:a.canonical_url||`/article/${a.slug}`},openGraph:{title:a.title,description:a.dek||undefined,type:'article'}};
}
export default async function ArticlePage({params}:Props){
 const {slug}=await params;const a=await getArticle(slug);if(!a)notFound();
 const sources=(a.article_sources||[]) as {source_name:string;source_url:string}[];
 const schema={"@context":"https://schema.org","@type":"NewsArticle","headline":a.title,"datePublished":a.published_at,"dateModified":a.updated_at,"description":a.dek,"mainEntityOfPage":a.canonical_url||`${process.env.NEXT_PUBLIC_SITE_URL}/article/${a.slug}`};
 return <><header className="top"><div className="wrap"><div className="masthead"><a className="brand" href="/">GLOBE<span>NIQ</span></a><span className="tag">THE WORLD, BEYOND THE HEADLINES.</span></div></div></header><main className="article"><div className="eyebrow">{a.category}</div><h1>{a.title}</h1>{a.dek&&<p className="intro">{a.dek}</p>}<div className="meta">Published {a.published_at?new Date(a.published_at).toLocaleString():'date unavailable'}</div><div className="notice" style={{margin:'24px 0'}}>This article is published with source attribution. See the source references below.</div><div>{String(a.body||'').split('\\n\\n').map((p:string,i:number)=><p key={i}>{p}</p>)}</div><h3>Sources and further reading</h3><ul>{sources.map((s,i)=><li key={i}><a href={s.source_url} rel="nofollow noopener noreferrer" target="_blank">{s.source_name}</a></li>)}</ul><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}}/></main></>;
}
