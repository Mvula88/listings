-- Proof of ownership: every listing needs a verified owner check before it can go live.
--
-- The seller uploads their ID and one ownership document (municipal account, title deed or
-- company papers), plus a letter of authority when selling for someone else. A moderator
-- checks that the names match and decides. The documents are deleted on every decision;
-- only the outcome is kept.
--
-- All writes go through the server (service role) after it has checked who is asking, so
-- sellers get read access to their own row only, and no one gets direct storage access.

create table if not exists public.ownership_checks (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null unique references public.properties(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  -- Who is listing: the owner, someone for a family member, an executor, or for a company/CC
  acting_as text check (acting_as in ('owner', 'on_behalf', 'estate', 'company')),
  -- The name as it appears on the ownership document
  name_on_documents text,
  ownership_doc_type text check (ownership_doc_type in ('municipal_account', 'title_deed', 'company_papers')),
  -- [{ kind: 'id' | 'ownership' | 'authority', path, name, uploaded_at }]
  documents jsonb not null default '[]'::jsonb,
  status text not null default 'incomplete'
    check (status in ('incomplete', 'submitted', 'verified', 'needs_more', 'rejected')),
  -- Shown to the seller when more is needed or the check is rejected
  reviewer_notes text,
  -- What the reviewer confirmed, kept after the documents are deleted
  checks_done jsonb,
  consent_at timestamptz,
  submitted_at timestamptz,
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  documents_deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ownership_checks_status_idx on public.ownership_checks (status);
create index if not exists ownership_checks_seller_idx on public.ownership_checks (seller_id);

alter table public.ownership_checks enable row level security;

drop policy if exists "Sellers read own ownership checks" on public.ownership_checks;
create policy "Sellers read own ownership checks" on public.ownership_checks
  for select to authenticated
  using (seller_id = auth.uid());

drop policy if exists "Admins read ownership checks" on public.ownership_checks;
create policy "Admins read ownership checks" on public.ownership_checks
  for select to authenticated
  using (exists (select 1 from public.admin_profiles where id = auth.uid() and is_active = true));

-- Private bucket for the documents. No storage policies: only the server can read or write.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'ownership-documents', 'ownership-documents', false, 5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
)
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- No listing goes live without a verified owner, whoever makes the change.
create or replace function public.require_verified_owner_to_publish()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'active' and (tg_op = 'INSERT' or old.status is distinct from 'active') then
    if not exists (
      select 1 from ownership_checks
      where property_id = new.id and status = 'verified'
    ) then
      raise exception 'Verify the owner before publishing this listing' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists require_verified_owner_to_publish on public.properties;
create trigger require_verified_owner_to_publish
  before insert or update of status on public.properties
  for each row execute function public.require_verified_owner_to_publish();

-- Reports from users: only for yourself, and always start as pending
drop policy if exists content_flags_anyone_create on public.content_flags;
create policy content_flags_anyone_create on public.content_flags
  for insert to authenticated
  with check (flagged_by = auth.uid() and status = 'pending' and reviewed_by is null);

-- Ownership decisions are logged with the other moderation actions
alter table public.moderation_audit drop constraint if exists moderation_audit_action_check;
alter table public.moderation_audit add constraint moderation_audit_action_check
  check (action in ('approved', 'rejected', 'flagged', 'unflagged', 'edited', 'image_deleted',
                    'owner_verified', 'owner_needs_more', 'owner_rejected'));
