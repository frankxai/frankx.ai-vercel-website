-- Daily content pipeline. Apply in the Supabase SQL editor or CLI.
-- This file is the source of truth in Git. Do not apply it from this change set.

create extension if not exists pgcrypto;

create table if not exists clusters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists keywords (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references clusters(id),
  phrase text not null,
  intent text,
  created_at timestamptz not null default now()
);

create table if not exists topics (
  id uuid primary key default gen_random_uuid(),
  cluster_id uuid references clusters(id),
  keyword_id uuid references keywords(id),
  planned_date date not null,
  title text not null,
  slug text not null unique,
  target_query text not null,
  intent text not null,
  format text not null default 'article',
  aeo_question text not null,
  status text not null default 'queued'
    check (status in ('queued', 'drafting', 'gated', 'held', 'published', 'failed', 'skipped')),
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references topics(id),
  slug text not null unique,
  status text not null default 'draft'
    check (status in ('draft', 'gated', 'published', 'failed')),
  body_mdx text,
  frontmatter jsonb not null default '{}'::jsonb,
  schema_json jsonb,
  canonical text,
  hero_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sources (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  title text not null,
  url text not null,
  retrieved_at timestamptz not null default now()
);

create table if not exists quality_gate_results (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  passed boolean not null,
  failures jsonb not null default '[]'::jsonb,
  word_count integer,
  created_at timestamptz not null default now()
);

create table if not exists metrics (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id) on delete cascade,
  impressions integer,
  clicks integer,
  citations integer,
  captured_at timestamptz not null default now()
);

create index if not exists topics_planned_date_idx on topics (planned_date, status);
create index if not exists posts_status_idx on posts (status);
