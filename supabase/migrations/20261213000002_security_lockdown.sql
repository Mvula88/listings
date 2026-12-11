-- Security lock-down before launch.
--
-- Fixes found in a pre-launch review:
--  1. admin_profiles and audit_logs had row level security switched off, so anyone with the
--     public key could make themselves an admin or rewrite the audit log.
--  2. payments accepted inserts from anyone.
--  3. suspend_user() trusted an admin id passed in by the caller.
--  4. Users could change protected columns on their own rows: profiles (suspension, referral
--     earnings), lawyers (verified, ratings, fees owed), viewings and offers (confirm or accept
--     their own requests, which reveals the other person's phone and email), transactions
--     (fees, closing fields, the other party), messages (rewrite received messages) and
--     conversations (participants).
--  5. Anyone could create a transaction naming any user as the other party, which reveals that
--     user's phone and email.
--  6. Any signed-in user could read every file in the transaction-documents bucket.
--
-- The rules below let the site's server (service role), security-definer functions and active
-- admins through, and limit everyone else to the changes the app actually makes.

-- ---------------------------------------------------------------------------------------------
-- Helpers (security definer, so policies on admin_profiles can use them without recursion)
-- ---------------------------------------------------------------------------------------------
create or replace function public.is_active_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where id = auth.uid() and is_active = true)
$$;

create or replace function public.is_active_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin_profiles where id = auth.uid() and is_active = true and role = 'super_admin')
$$;

-- True for the server (service role), table owners and security-definer code; false for app users.
create or replace function public.is_privileged_role()
returns boolean language sql stable as $$
  select current_user not in ('authenticated', 'anon')
$$;

-- ---------------------------------------------------------------------------------------------
-- 1. admin_profiles and audit_logs
-- ---------------------------------------------------------------------------------------------
alter table public.admin_profiles enable row level security;
revoke all on public.admin_profiles from anon;
-- Many public policies check "is this user an admin?" with a subquery on admin_profiles.
-- Logged-out visitors need SELECT for that subquery to run; with no anon policy they see 0 rows.
grant select on public.admin_profiles to anon;

drop policy if exists "Admins read own or all" on public.admin_profiles;
create policy "Admins read own or all" on public.admin_profiles
  for select to authenticated
  using (id = auth.uid() or public.is_active_admin());

drop policy if exists "Admins update own activity" on public.admin_profiles;
create policy "Admins update own activity" on public.admin_profiles
  for update to authenticated
  using (id = auth.uid() or public.is_active_super_admin())
  with check (id = auth.uid() or public.is_active_super_admin());

drop policy if exists "Super admins remove admins" on public.admin_profiles;
create policy "Super admins remove admins" on public.admin_profiles
  for delete to authenticated
  using (public.is_active_super_admin());
-- No insert policy: admins are created by accept_moderator_invitation() or the server.

create or replace function public.guard_admin_profiles()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_super_admin() then
    return new;
  end if;
  -- An admin updating their own row may only touch activity fields
  if new.id is distinct from old.id
     or new.role is distinct from old.role
     or new.permissions is distinct from old.permissions
     or new.is_active is distinct from old.is_active
     or new.status is distinct from old.status
     or new.created_by is distinct from old.created_by
     or new.suspension_reason is distinct from old.suspension_reason
     or new.suspended_at is distinct from old.suspended_at
     or new.suspended_by is distinct from old.suspended_by then
    raise exception 'Only a super admin can change admin roles' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_admin_profiles on public.admin_profiles;
create trigger guard_admin_profiles before update on public.admin_profiles
  for each row execute function public.guard_admin_profiles();

alter table public.audit_logs enable row level security;
revoke all on public.audit_logs from anon;
drop policy if exists "Admins read audit log" on public.audit_logs;
create policy "Admins read audit log" on public.audit_logs
  for select to authenticated using (public.is_active_admin());
drop policy if exists "Admins write own audit entries" on public.audit_logs;
create policy "Admins write own audit entries" on public.audit_logs
  for insert to authenticated with check (public.is_active_admin() and admin_id = auth.uid());

-- ---------------------------------------------------------------------------------------------
-- 2. payments: only the server writes payments
-- ---------------------------------------------------------------------------------------------
drop policy if exists "System can insert payments" on public.payments;
revoke insert, update, delete, truncate on public.payments from anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- 3. Functions that must not be called by app users
-- ---------------------------------------------------------------------------------------------
revoke execute on function public.suspend_user(uuid, uuid, text, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.get_property_moderation_info(uuid) from public, anon;
-- Old unused self-service verification rows (replaced by ownership_checks)
drop policy if exists seller_create_verifications on public.property_verifications;

-- ---------------------------------------------------------------------------------------------
-- 4a. profiles: suspension, deletion and referral fields are not user-editable
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_profile_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.is_suspended := false;
    new.suspended_until := null;
    new.referrals_made := 0;
    new.referrals_completed := 0;
    new.referral_earnings := 0;
    new.is_deleted := false;
    new.deleted_at := null;
    new.deleted_by := null;
    return new;
  end if;
  if new.id is distinct from old.id
     or new.is_suspended is distinct from old.is_suspended
     or new.suspended_until is distinct from old.suspended_until
     or new.referral_code is distinct from old.referral_code
     or new.referrals_made is distinct from old.referrals_made
     or new.referrals_completed is distinct from old.referrals_completed
     or new.referral_earnings is distinct from old.referral_earnings
     or new.is_deleted is distinct from old.is_deleted
     or new.deleted_at is distinct from old.deleted_at
     or new.deleted_by is distinct from old.deleted_by
     or new.original_name is distinct from old.original_name then
    raise exception 'These profile fields can only be changed by Propzuri' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_profile_fields on public.profiles;
create trigger guard_profile_fields before insert or update on public.profiles
  for each row execute function public.guard_profile_fields();

-- ---------------------------------------------------------------------------------------------
-- 4b. lawyers: verification, ratings and fees owed are set by Propzuri only
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_lawyer_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.verified := false;
    new.verified_at := null;
    new.verified_by := null;
    new.verification_notes := null;
    new.rating := null;
    new.average_rating := null;
    new.review_count := 0;
    new.transactions_completed := 0;
    new.communication_score := null;
    new.professionalism_score := null;
    new.efficiency_score := null;
    new.recommendation_rate := null;
    new.suspended_for_non_payment := false;
    new.suspension_date := null;
    new.total_outstanding_fees := 0;
    return new;
  end if;
  if new.profile_id is distinct from old.profile_id
     or new.verified is distinct from old.verified
     or new.verified_at is distinct from old.verified_at
     or new.verified_by is distinct from old.verified_by
     or new.verification_notes is distinct from old.verification_notes
     or new.rating is distinct from old.rating
     or new.average_rating is distinct from old.average_rating
     or new.review_count is distinct from old.review_count
     or new.transactions_completed is distinct from old.transactions_completed
     or new.communication_score is distinct from old.communication_score
     or new.professionalism_score is distinct from old.professionalism_score
     or new.efficiency_score is distinct from old.efficiency_score
     or new.recommendation_rate is distinct from old.recommendation_rate
     or new.remittance_status is distinct from old.remittance_status
     or new.suspended_for_non_payment is distinct from old.suspended_for_non_payment
     or new.suspension_date is distinct from old.suspension_date
     or new.last_remittance_date is distinct from old.last_remittance_date
     or new.total_outstanding_fees is distinct from old.total_outstanding_fees then
    raise exception 'These lawyer fields can only be changed by Propzuri' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_lawyer_fields on public.lawyers;
create trigger guard_lawyer_fields before insert or update on public.lawyers
  for each row execute function public.guard_lawyer_fields();

-- ---------------------------------------------------------------------------------------------
-- 4c. property_viewings: only the seller confirms or completes; nobody changes who is involved
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_viewing_fields()
returns trigger language plpgsql set search_path = public as $$
declare
  owner uuid;
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    select seller_id into owner from properties where id = new.property_id;
    if owner is null then
      raise exception 'Listing not found' using errcode = '42501';
    end if;
    new.seller_id := owner;
    new.status := 'pending';
    new.confirmed_date := null;
    new.confirmed_time := null;
    new.confirmed_at := null;
    new.completed_at := null;
    new.seller_response := null;
    return new;
  end if;
  if new.property_id is distinct from old.property_id
     or new.buyer_id is distinct from old.buyer_id
     or new.seller_id is distinct from old.seller_id then
    raise exception 'A viewing cannot be moved to other people' using errcode = '42501';
  end if;
  if auth.uid() = old.seller_id then
    return new;
  end if;
  -- The buyer may change their own request or cancel it, nothing else
  if new.status is distinct from old.status and new.status <> 'cancelled' then
    raise exception 'Only the seller can confirm a viewing' using errcode = '42501';
  end if;
  if new.confirmed_date is distinct from old.confirmed_date
     or new.confirmed_time is distinct from old.confirmed_time
     or new.confirmed_at is distinct from old.confirmed_at
     or new.completed_at is distinct from old.completed_at
     or new.seller_response is distinct from old.seller_response then
    raise exception 'Only the seller can confirm a viewing' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_viewing_fields on public.property_viewings;
create trigger guard_viewing_fields before insert or update on public.property_viewings
  for each row execute function public.guard_viewing_fields();

-- ---------------------------------------------------------------------------------------------
-- 4d. property_offers: the buyer can't accept their own offer (only a counter offer)
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_offer_fields()
returns trigger language plpgsql set search_path = public as $$
declare
  owner uuid;
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    select seller_id into owner from properties where id = new.property_id;
    if owner is null then
      raise exception 'Listing not found' using errcode = '42501';
    end if;
    new.seller_id := owner;
    new.status := 'pending';
    new.counter_amount := null;
    new.counter_message := null;
    new.seller_response := null;
    new.responded_at := null;
    new.accepted_at := null;
    new.transaction_id := null;
    return new;
  end if;
  if new.property_id is distinct from old.property_id
     or new.buyer_id is distinct from old.buyer_id
     or new.seller_id is distinct from old.seller_id
     or new.transaction_id is distinct from old.transaction_id then
    raise exception 'An offer cannot be moved to other people' using errcode = '42501';
  end if;
  if auth.uid() = old.seller_id then
    -- The seller responds; they can't change what the buyer offered
    if new.offer_amount is distinct from old.offer_amount
       or new.message is distinct from old.message
       or new.conditions is distinct from old.conditions then
      raise exception 'Only the buyer can change their offer' using errcode = '42501';
    end if;
    return new;
  end if;
  -- The buyer
  if new.counter_amount is distinct from old.counter_amount
     or new.counter_message is distinct from old.counter_message
     or new.seller_response is distinct from old.seller_response then
    raise exception 'Only the seller can respond to an offer' using errcode = '42501';
  end if;
  if new.status is distinct from old.status then
    if new.status = 'accepted' then
      -- Accepting the seller's counter offer, at the counter amount
      if old.status <> 'countered' or new.offer_amount is distinct from old.counter_amount then
        raise exception 'Only the seller can accept an offer' using errcode = '42501';
      end if;
    elsif new.status not in ('withdrawn', 'rejected') then
      raise exception 'Only the seller can change this offer' using errcode = '42501';
    end if;
  elsif new.offer_amount is distinct from old.offer_amount and old.status <> 'pending' then
    raise exception 'This offer can no longer be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_offer_fields on public.property_offers;
create trigger guard_offer_fields before insert or update on public.property_offers
  for each row execute function public.guard_offer_fields();

-- ---------------------------------------------------------------------------------------------
-- 4e/5. transactions: only between the real buyer and seller; fees and closing are not user-set
-- ---------------------------------------------------------------------------------------------
drop policy if exists "Users can create transactions" on public.transactions;
create policy "Users can create transactions" on public.transactions
  for insert with check (auth.uid() is not null and (buyer_id = auth.uid() or seller_id = auth.uid()));

create or replace function public.guard_transaction_fields()
returns trigger language plpgsql set search_path = public as $$
declare
  inq record;
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    -- The parties must come from a real inquiry, or from an accepted offer on this listing
    if new.inquiry_id is not null then
      select buyer_id, seller_id, property_id into inq from inquiries where id = new.inquiry_id;
      if inq is null or inq.buyer_id is distinct from new.buyer_id or inq.seller_id is distinct from new.seller_id
         or inq.property_id is distinct from new.property_id then
        raise exception 'This deal does not match the inquiry' using errcode = '42501';
      end if;
    elsif not exists (
      select 1 from property_offers o
      where o.property_id = new.property_id and o.status = 'accepted'
        and o.buyer_id = new.buyer_id and o.seller_id = new.seller_id
    ) then
      raise exception 'A deal needs an accepted offer' using errcode = '42501';
    end if;
    new.status := 'initiated';
    new.lawyer_buyer_id := null;
    new.lawyer_seller_id := null;
    new.lawyers_selected_at := null;
    new.completed_at := null;
    new.deal_closed_at := null;
    new.deal_closed_by := null;
    new.settlement_reference := null;
    new.fee_collected := null;
    new.fee_remitted := null;
    new.fee_remitted_at := null;
    new.lawyer_commission_amount := null;
    new.lawyer_commission_paid := null;
    new.lawyer_commission_paid_at := null;
    new.remittance_due_date := null;
    new.remittance_overdue := null;
    new.remittance_reminder_sent_at := null;
    return new;
  end if;
  if new.inquiry_id is distinct from old.inquiry_id
     or new.property_id is distinct from old.property_id
     or new.buyer_id is distinct from old.buyer_id
     or new.seller_id is distinct from old.seller_id
     or new.agreed_price is distinct from old.agreed_price
     or new.platform_fee_amount is distinct from old.platform_fee_amount
     or new.completed_at is distinct from old.completed_at
     or new.deal_closed_at is distinct from old.deal_closed_at
     or new.deal_closed_by is distinct from old.deal_closed_by
     or new.settlement_reference is distinct from old.settlement_reference
     or new.fee_collected is distinct from old.fee_collected
     or new.fee_remitted is distinct from old.fee_remitted
     or new.fee_remitted_at is distinct from old.fee_remitted_at
     or new.lawyer_commission_amount is distinct from old.lawyer_commission_amount
     or new.lawyer_commission_paid is distinct from old.lawyer_commission_paid
     or new.lawyer_commission_paid_at is distinct from old.lawyer_commission_paid_at
     or new.remittance_due_date is distinct from old.remittance_due_date
     or new.remittance_overdue is distinct from old.remittance_overdue
     or new.remittance_reminder_sent_at is distinct from old.remittance_reminder_sent_at then
    raise exception 'These deal fields can only be changed by the lawyer or Propzuri' using errcode = '42501';
  end if;
  if new.status is distinct from old.status and new.status = 'completed' then
    raise exception 'Only the lawyer can close a deal' using errcode = '42501';
  end if;
  -- Each side chooses only its own lawyer, and only a verified one
  if new.lawyer_buyer_id is distinct from old.lawyer_buyer_id then
    if auth.uid() <> old.buyer_id then
      raise exception 'Only the buyer chooses the buyer''s lawyer' using errcode = '42501';
    end if;
    if new.lawyer_buyer_id is not null and not exists (select 1 from lawyers where id = new.lawyer_buyer_id and verified) then
      raise exception 'Choose a verified lawyer' using errcode = '42501';
    end if;
  end if;
  if new.lawyer_seller_id is distinct from old.lawyer_seller_id then
    if auth.uid() <> old.seller_id then
      raise exception 'Only the seller chooses the seller''s lawyer' using errcode = '42501';
    end if;
    if new.lawyer_seller_id is not null and not exists (select 1 from lawyers where id = new.lawyer_seller_id and verified) then
      raise exception 'Choose a verified lawyer' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists guard_transaction_fields on public.transactions;
create trigger guard_transaction_fields before insert or update on public.transactions
  for each row execute function public.guard_transaction_fields();

-- ---------------------------------------------------------------------------------------------
-- 4f. messages and conversations
-- ---------------------------------------------------------------------------------------------
create or replace function public.guard_message_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  -- The recipient may only mark a message as read
  if new.content is distinct from old.content
     or new.sender_id is distinct from old.sender_id
     or new.recipient_id is distinct from old.recipient_id
     or new.conversation_id is distinct from old.conversation_id
     or new.transaction_id is distinct from old.transaction_id
     or new.created_at is distinct from old.created_at then
    raise exception 'Messages cannot be edited' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_message_fields on public.messages;
create trigger guard_message_fields before update on public.messages
  for each row execute function public.guard_message_fields();

create or replace function public.guard_conversation_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if new.participants is distinct from old.participants
     or new.property_id is distinct from old.property_id
     or new.inquiry_id is distinct from old.inquiry_id then
    raise exception 'Conversation members cannot be changed' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_conversation_fields on public.conversations;
create trigger guard_conversation_fields before update on public.conversations
  for each row execute function public.guard_conversation_fields();

-- ---------------------------------------------------------------------------------------------
-- 6. transaction-documents: only the people on that deal (folder = transaction id)
-- ---------------------------------------------------------------------------------------------
create or replace function public.is_transaction_party(tx_folder text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from transactions t
    left join lawyers lb on lb.id = t.lawyer_buyer_id
    left join lawyers ls on ls.id = t.lawyer_seller_id
    where t.id::text = tx_folder
      and auth.uid() in (t.buyer_id, t.seller_id, lb.profile_id, ls.profile_id)
  ) or public.is_active_admin()
$$;

drop policy if exists "Transaction participants can view documents" on storage.objects;
create policy "Transaction participants can view documents" on storage.objects
  for select to authenticated
  using (bucket_id = 'transaction-documents' and public.is_transaction_party((storage.foldername(name))[1]));

drop policy if exists "Transaction participants can upload documents" on storage.objects;
create policy "Transaction participants can upload documents" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'transaction-documents'
    and public.is_transaction_party((storage.foldername(name))[1])
    and (storage.foldername(name))[2] = auth.uid()::text
  );

drop policy if exists "Document owners can delete" on storage.objects;
create policy "Document owners can delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'transaction-documents' and (storage.foldername(name))[2] = auth.uid()::text);
