create extension if not exists pgcrypto;

create table if not exists public.sources (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 feed_url text not null unique,
 website_url text,
 category text not null default 'world',
 license_notes text not null,
 attribution_text text,
 active boolean not null default false,
 created_at timestamptz not null default now()
);

create table if not exists public.raw_stories (
 id uuid primary key default gen_random_uuid(),
 source_id uuid not null references public.sources(id) on delete cascade,
 external_id text,
 url text not null,
 title text not null,
 summary text,
 published_at timestamptz,
 discovered_at timestamptz not null default now(),
 content_hash text not null,
 status text not null default 'collected' check(status in ('collected','reviewed','ignored','drafted')),
 unique(source_id,url)
);
create index if not exists raw_stories_discovered_idx on public.raw_stories(discovered_at desc);

create table if not exists public.articles (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique,
 title text not null,
 dek text,
 body text not null,
 category text not null default 'world',
 language text not null default 'en',
 status text not null default 'pending_review' check(status in ('pending_review','approved','published','rejected')),
 seo_title text,
 meta_description text,
 focus_keyword text,
 canonical_url text,
 published_at timestamptz,
 updated_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
create index if not exists articles_public_idx on public.articles(status,published_at desc);

create table if not exists public.article_sources (
 article_id uuid not null references public.articles(id) on delete cascade,
 source_id uuid references public.sources(id) on delete set null,
 source_name text not null,
 source_url text not null,
 primary key(article_id,source_url)
);

create table if not exists public.automation_logs (
 id uuid primary key default gen_random_uuid(),
 job_name text not null,
 status text not null,
 started_at timestamptz not null default now(),
 finished_at timestamptz,
 items_seen integer not null default 0,
 items_added integer not null default 0,
 error_summary text
);

-- Public visitors can read published articles only.
alter table public.articles enable row level security;
create policy "public read published articles" on public.articles for select using (status='published');

alter table public.article_sources enable row level security;
create policy "public read sources for published articles" on public.article_sources for select using (
 exists(select 1 from public.articles a where a.id=article_id and a.status='published')
);

-- All ingestion tables are server-side only. No anon/authenticated write policies.
alter table public.sources enable row level security;
alter table public.raw_stories enable row level security;
alter table public.automation_logs enable row level security;
