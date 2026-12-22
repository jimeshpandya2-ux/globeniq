# GLOBENIQ starter

A production-oriented starter for a multilingual, AI-assisted global newsroom.

## What this starter does
- Next.js editorial website with a homepage and article route.
- Supabase/PostgreSQL schema for sources, collected stories, articles and automation runs.
- Python RSS ingestion worker with URL deduplication and a 15-minute schedule.
- Editorial approval by default: generated drafts are never automatically published.
- SEO metadata, canonical URLs, NewsArticle JSON-LD, robots.txt and sitemap route.
- Render deployment blueprint.

## Important launch requirements
1. Use only RSS feeds, APIs and websites whose terms expressly permit your intended use.
2. This starter stores RSS metadata and links. It does not copy full source articles.
3. AI-generated content must be checked against source evidence. Do not publish unsupported claims.
4. Do not publish at scale without meaningful editorial review and original value.
5. Supabase Free is for initial testing. Configure backups and a paid database before relying on this as a commercial newsroom.
6. Do not commit `.env` files or private keys.

## Local setup
Requirements: Node.js 20+, Python 3.11+, a Supabase project.

### 1. Database
Run `supabase/migrations/0001_initial.sql` in the Supabase SQL editor.

### 2. Website
```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
The homepage can render without Supabase; article data requires the schema and credentials.

### 3. Worker
```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\\Scripts\\activate
pip install -r worker/requirements.txt
cp worker/.env.example worker/.env
python worker/collect_news.py
```

The worker only collects permitted RSS metadata and creates `raw_stories`. It intentionally does not generate or publish articles until a licensed AI provider and editorial policy are configured.

### 4. Add sources
Insert approved feed URLs into `sources` with `active = true`. Confirm the publisher's feed terms and attribution requirements first.

Example:
```sql
insert into public.sources (name, feed_url, category, license_notes, active)
values ('Example Publisher', 'https://example.com/feed.xml', 'world',
        'Feed use reviewed; link and attribution required', true);
```
Do not use this example URL as a real source.

## Deployment overview
- Push this repository to a private GitHub repository.
- Create a Render Web Service from the repository using `render.yaml` (or configure it manually).
- Set the required environment variables in Render.
- Create a separate Render Cron Job using the worker Dockerfile and schedule `*/15 * * * *`.
- Add the Render custom domain only after the service is deployed; follow the DNS records Render provides.
- Configure Cloudflare DNS, SSL/TLS Full (strict), and test the origin certificate before enabling proxying.

## Required environment variables
Website:
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Worker:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `WORKER_BATCH_LIMIT` (optional; default 50)

Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser.

## Before public launch
- Add real administrator authentication and enforce authorization on every `/admin` and write endpoint.
- Add rate limiting, monitoring, error alerts and tested database backups.
- Add an editorial review UI and a secure server-side publishing endpoint.
- Configure a licensed news API and AI provider only after reviewing terms, privacy and costs.
- Add translation workflow with human review for each supported language.
- Verify structured data with Google's Rich Results Test and validate sitemap in Search Console.

This is a starter codebase, not a finished, audited production system.
