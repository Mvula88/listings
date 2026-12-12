-- Deleting an account (auth.users) now removes the person's profile and their own data.
-- Before, profiles.id had no ON DELETE rule, so an account could not be deleted at all,
-- and about 30 other links to profiles would have blocked it too.
--
-- The rule for each link:
--   * CASCADE   - the person's own things: listings, enquiries, saved items, invitations they sent.
--   * SET NULL  - records someone else or the law still needs: deals, payments, deal documents,
--                 messages already sent, lawyer firm records, and "reviewed by" / "verified by"
--                 stamps on staff actions. The record stays, without the person's id.

create or replace function pg_temp.set_fk(tbl regclass, col text, ref regclass, action text)
returns void language plpgsql as $$
declare
  con text;
begin
  select c.conname into con
  from pg_constraint c
  join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any(c.conkey)
  where c.contype = 'f' and c.conrelid = tbl and c.confrelid = ref and a.attname = col
    and array_length(c.conkey, 1) = 1;
  if con is null then
    raise exception 'No foreign key on %.% to %', tbl, col, ref;
  end if;
  if action = 'SET NULL' then
    execute format('alter table %s alter column %I drop not null', tbl, col);
  end if;
  execute format('alter table %s drop constraint %I', tbl, con);
  execute format('alter table %s add constraint %I foreign key (%I) references %s(id) on delete %s',
                 tbl, con, col, ref, action);
end;
$$;

-- The account itself
select pg_temp.set_fk('public.profiles', 'id', 'auth.users', 'CASCADE');
select pg_temp.set_fk('public.profiles', 'deleted_by', 'auth.users', 'SET NULL');

-- The person's own things
select pg_temp.set_fk('public.properties', 'seller_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.inquiries', 'buyer_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.inquiries', 'seller_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.saved_properties', 'user_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.lawyer_matches', 'user_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.reviews', 'user_id', 'public.profiles', 'CASCADE');
select pg_temp.set_fk('public.moderator_invitations', 'invited_by', 'public.profiles', 'CASCADE');

-- Shared and legal records stay, without the person
select pg_temp.set_fk('public.transactions', 'buyer_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.transactions', 'seller_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.transactions', 'deal_closed_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.payments', 'user_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.messages', 'sender_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.messages', 'recipient_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.transaction_documents', 'uploaded_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.lawyers', 'profile_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.blog_posts', 'author_id', 'public.profiles', 'SET NULL');

-- Staff stamps on reviews, verifications and settings
select pg_temp.set_fk('public.admin_profiles', 'suspended_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.admin_profiles', 'created_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.audit_logs', 'admin_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.content_flags', 'reviewed_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.fee_remittances', 'verified_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.lawyer_documents', 'reviewed_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.lawyer_reconciliation_reports', 'verified_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.lawyers', 'verified_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.moderation_audit', 'reviewer_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.ownership_checks', 'reviewed_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.platform_settings', 'updated_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.properties', 'moderated_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.property_reviews', 'reviewer_id', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.property_verifications', 'verified_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.transaction_documents', 'verified_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.user_suspensions', 'suspended_by', 'public.profiles', 'SET NULL');
select pg_temp.set_fk('public.user_suspensions', 'lifted_by', 'public.profiles', 'SET NULL');

-- When a listing goes, the conversations and deals about it stay
select pg_temp.set_fk('public.conversations', 'property_id', 'public.properties', 'SET NULL');
select pg_temp.set_fk('public.inquiries', 'property_id', 'public.properties', 'CASCADE');
select pg_temp.set_fk('public.saved_properties', 'property_id', 'public.properties', 'CASCADE');
select pg_temp.set_fk('public.transactions', 'property_id', 'public.properties', 'SET NULL');
select pg_temp.set_fk('public.conversations', 'inquiry_id', 'public.inquiries', 'SET NULL');
select pg_temp.set_fk('public.transactions', 'inquiry_id', 'public.inquiries', 'SET NULL');
