-- Vishant portfolio schema. Run in Supabase SQL editor or via `supabase db push`.
create extension if not exists pgcrypto;

-- Admin allow-list: only users listed here pass is_admin().
create table public.admin_users (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.admin_users where user_id = auth.uid()) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;

create table public.profile (
  id int primary key default 1 check (id = 1),
  full_name text not null default 'Vishant Ubale',
  headline text, intro text, about text, avatar_url text, contact_email text,
  currently_learning text[] default '{}', updated_at timestamptz default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null, summary text, overview text, problem text, solution text,
  features text[] default '{}', technologies text[] default '{}', category text,
  status text default 'in-progress', cover_url text,
  github_url text, demo_url text, docs_url text,
  extra_links jsonb default '[]',          -- [{label,url}] validated in app
  featured boolean default false, published boolean default false,
  sort_order int default 0, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  url text not null, alt text, sort_order int default 0
);
create table public.skills (
  id uuid primary key default gen_random_uuid(), name text not null, category text not null,
  icon text, sort_order int default 0, visible boolean default true
);
create table public.education (
  id uuid primary key default gen_random_uuid(), institution text not null, course text not null,
  department text, description text, start_date date, end_date date, sort_order int default 0, visible boolean default true
);
create table public.achievements (
  id uuid primary key default gen_random_uuid(), title text not null, description text,
  achieved_on date, image_url text, featured boolean default false, visible boolean default true
);
create table public.certificates (
  id uuid primary key default gen_random_uuid(), name text not null, issuer text not null,
  issued_on date, credential_id text, credential_url text, category text,
  file_url text, file_type text check (file_type in ('image','pdf')), visible boolean default true,
  sort_order int default 0
);
create table public.experience (
  id uuid primary key default gen_random_uuid(), role text not null, organization text not null,
  description text, start_date date, end_date date, visible boolean default true
);
create table public.blog_posts (
  id uuid primary key default gen_random_uuid(), slug text unique not null check (slug ~ '^[a-z0-9-]+$'),
  title text not null, excerpt text, content text, cover_url text, category text,
  featured boolean default false, published boolean default false, published_at timestamptz,
  created_at timestamptz default now(), updated_at timestamptz default now()
);
create table public.gallery (
  id uuid primary key default gen_random_uuid(), url text not null, caption text, sort_order int default 0
);
create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null,                  -- 'linkedin','github',... or 'custom'
  label text, url text not null,
  icon text, enabled boolean default true, in_resume boolean default false,
  sort_order int default 0, created_at timestamptz default now(),
  -- safe schemes only; email/whatsapp/telegram handled via https or mailto
  constraint social_url_scheme check (url ~* '^(https://|mailto:)')
);
create table public.site_settings (key text primary key, value jsonb not null, updated_at timestamptz default now());

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 100),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 254),
  subject text not null check (char_length(subject) between 3 and 150),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'unread' check (status in ('unread','read','archived')),
  created_at timestamptz default now()
);

create trigger t_projects before update on public.projects for each row execute function touch_updated_at();
create trigger t_posts before update on public.blog_posts for each row execute function touch_updated_at();
create index on public.projects (published, featured, sort_order);
create index on public.blog_posts (published, published_at desc);
create index on public.social_links (enabled, sort_order);
create index on public.contact_messages (status, created_at desc);

-- Row Level Security
do $$ declare t text; begin
  foreach t in array array['profile','projects','project_images','skills','education','achievements',
    'certificates','experience','blog_posts','gallery','social_links','site_settings','contact_messages','admin_users']
  loop execute format('alter table public.%I enable row level security', t); end loop; end $$;

-- Admin: full access everywhere
do $$ declare t text; begin
  foreach t in array array['profile','projects','project_images','skills','education','achievements',
    'certificates','experience','blog_posts','gallery','social_links','site_settings','contact_messages']
  loop execute format('create policy "admin all" on public.%I for all using (is_admin()) with check (is_admin())', t); end loop; end $$;

-- Public: read only what is meant to be public
create policy "public read" on public.profile for select using (true);
create policy "public read" on public.projects for select using (published);
create policy "public read" on public.project_images for select
  using (exists (select 1 from public.projects p where p.id = project_id and p.published));
create policy "public read" on public.skills for select using (visible);
create policy "public read" on public.education for select using (visible);
create policy "public read" on public.achievements for select using (visible);
create policy "public read" on public.certificates for select using (visible);
create policy "public read" on public.experience for select using (visible);
create policy "public read" on public.blog_posts for select using (published);
create policy "public read" on public.gallery for select using (true);
create policy "public read" on public.social_links for select using (enabled);
create policy "public read" on public.site_settings for select using (true);

-- Contact: anonymous INSERT only (constraints above validate); never readable publicly
create policy "public send" on public.contact_messages for insert to anon, authenticated
  with check (status = 'unread');
-- admin_users: no public policies. Add yourself manually (see README).

-- Storage: public-read bucket, admin-only writes
insert into storage.buckets (id, name, public) values ('portfolio','portfolio',true) on conflict do nothing;
create policy "storage public read" on storage.objects for select using (bucket_id = 'portfolio');
create policy "storage admin write" on storage.objects for insert with check (bucket_id = 'portfolio' and public.is_admin());
create policy "storage admin update" on storage.objects for update using (bucket_id = 'portfolio' and public.is_admin());
create policy "storage admin delete" on storage.objects for delete using (bucket_id = 'portfolio' and public.is_admin());
