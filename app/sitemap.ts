import type {MetadataRoute} from 'next';
import {supabase} from '../lib/supabase';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const site=process.env.NEXT_PUBLIC_SITE_URL||'https://globeniq.com';
 if(!supabase)return [{url:site,lastModified:new Date()}];
 const {data}=await supabase.from('articles').select('slug,updated_at').eq('status','published').eq('language','en').limit(5000);
 return [{url:site,lastModified:new Date()},...(data||[]).map(a=>({url:`${site}/article/${a.slug}`,lastModified:a.updated_at?new Date(a.updated_at):new Date()}))];
}
