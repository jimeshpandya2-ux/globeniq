import Link from 'next/link';
import {supabase} from '../lib/supabase';
type Article={id:string;slug:string;title:string;dek:string|null;category:string;published_at:string|null;language:string};
async function getArticles():Promise<Article[]>{
 if(!supabase) return [];
 const {data,error}=await supabase.from('articles').select('id,slug,title,dek,category,published_at,language').eq('status','published').eq('language','en').order('published_at',{ascending:false}).limit(12);
 if(error){console.error('Article query failed');return []} return (data||[]) as Article[];
}
export default async function Home(){
 const articles=await getArticles();
 return <><header className="top"><div className="wrap"><div className="topbar"><span>GLOBAL PERSPECTIVES · CLEARLY SOURCED</span><span>Independent journalism</span></div><div className="masthead"><Link href="/" className="brand">GLOBE<span>NIQ</span></Link><div className="tag">THE WORLD, BEYOND THE HEADLINES.</div></div><nav className="nav">{['World','Technology','AI','Business','Politics','Sports','Entertainment','Science'].map(x=><Link key={x} href={'/'+x.toLowerCase()}>{x}</Link>)}</nav></div></header>
 <main className="wrap"><section className="hero"><div className="eyebrow">A clearer view of what matters</div><h1>Understand the world.<br/>Look beyond the headlines.</h1><p className="intro">GLOBENIQ brings together carefully sourced reporting, context and analysis on the events shaping our world. Every story should show where its information comes from.</p></section>
 <div className="sectionhead"><span>Latest stories</span><span className="meta">GLOBAL DESK</span></div>
 {articles.length?<div className="grid">{articles.map(a=><article className="card" key={a.id}><div className="pill">{a.category}</div><h2><Link href={'/article/'+a.slug}>{a.title}</Link></h2><p className="meta">{a.dek||'Read the latest reporting and context.'}</p><div className="meta">{a.published_at?new Date(a.published_at).toLocaleDateString('en',{dateStyle:'medium'}):'Recently updated'}</div></article>)}</div>:<div className="notice">The newsroom is being prepared. Published stories will appear here after editorial review. No unverified or automatically copied stories are displayed.</div>}
 </main><footer className="footer"><div className="wrap">© {new Date().getFullYear()} GLOBENIQ. Reporting with context and source transparency.</div></footer></>;
}
