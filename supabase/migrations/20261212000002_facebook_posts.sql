-- A record of every listing posted to the Propzuri Facebook Page.
-- Used to show "Posted on Facebook" links to moderators and to stop the automatic
-- post-on-approve from posting the same listing twice.
-- Rows are written only by the server (service role); moderators and admins can read them.

create table if not exists public.facebook_posts (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  post_id text not null,
  automatic boolean not null default false,
  posted_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists facebook_posts_property_idx on public.facebook_posts (property_id, created_at desc);

alter table public.facebook_posts enable row level security;

drop policy if exists "Moderators read facebook posts" on public.facebook_posts;
create policy "Moderators read facebook posts" on public.facebook_posts
  for select using (
    exists (select 1 from public.admin_profiles a where a.id = auth.uid() and a.is_active = true)
  );
