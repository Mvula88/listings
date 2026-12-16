-- Transfer progress: the conveyancers on a deal post which step the transfer has reached,
-- with an optional short note. The buyer and seller see the timeline on their deal page.
-- Nothing sensitive is stored here, only the step, a note and who posted it.

create table if not exists public.transaction_updates (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  lawyer_id uuid not null references public.lawyers(id) on delete cascade,
  posted_by uuid not null references public.profiles(id) on delete cascade,
  stage text not null check (stage in (
    'instruction_received',
    'fica_received',
    'finance_approved',
    'transfer_duty_paid',
    'rates_clearance',
    'documents_signed',
    'lodged',
    'registered'
  )),
  note text check (note is null or char_length(note) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists transaction_updates_transaction_idx
  on public.transaction_updates (transaction_id, created_at desc);

alter table public.transaction_updates enable row level security;

-- Read: the buyer, the seller, and the conveyancers on that deal
drop policy if exists "Deal parties can read transfer updates" on public.transaction_updates;
create policy "Deal parties can read transfer updates" on public.transaction_updates
  for select using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_updates.transaction_id
        and (
          t.buyer_id = auth.uid()
          or t.seller_id = auth.uid()
          or exists (
            select 1 from public.lawyers l
            where l.profile_id = auth.uid()
              and l.id in (t.lawyer_buyer_id, t.lawyer_seller_id)
          )
        )
    )
    or public.is_active_admin()
  );

-- Write: only a conveyancer on that deal, posting as themselves
drop policy if exists "Deal conveyancers can post transfer updates" on public.transaction_updates;
create policy "Deal conveyancers can post transfer updates" on public.transaction_updates
  for insert with check (
    posted_by = auth.uid()
    and exists (
      select 1
      from public.transactions t
      join public.lawyers l on l.id = transaction_updates.lawyer_id
      where t.id = transaction_updates.transaction_id
        and l.profile_id = auth.uid()
        and l.id in (t.lawyer_buyer_id, t.lawyer_seller_id)
    )
  );

-- No updates or deletes from the app: the timeline is a record
