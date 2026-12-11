-- Sellers may edit their own listings (RLS "Sellers can update own properties"), but RLS can't
-- limit WHICH columns they change. Without this guard a seller could call the database directly
-- and publish their own listing, mark it approved, verified, featured or premium.
--
-- This trigger lets only active admins/moderators and the server (service role, security-definer
-- functions) change those fields. Ordinary edits by sellers keep working.

create or replace function public.guard_property_moderation_fields()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- The server (service role) and security-definer functions run as a privileged role.
  if current_user not in ('authenticated', 'anon') then
    return new;
  end if;

  -- Active admins and moderators may change anything.
  if exists (select 1 from admin_profiles where id = auth.uid() and is_active = true) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    -- A new listing always waits for review and starts without paid or verified extras.
    if new.status is distinct from 'draft' then
      new.status := 'pending_review';
    end if;
    new.moderation_status := 'pending';
    new.moderation_notes := null;
    new.moderated_by := null;
    new.moderated_at := null;
    new.featured := false;
    new.featured_until := null;
    new.is_featured := false;
    new.premium := false;
    new.is_premium := false;
    new.premium_until := null;
    new.is_verified := false;
    new.verified_at := null;
    new.verification_level := 'none';
    return new;
  end if;

  -- UPDATE by a seller
  if new.status = 'active' and old.status is distinct from 'active' then
    raise exception 'Only a moderator can publish a listing' using errcode = '42501';
  end if;

  if new.moderation_status is distinct from old.moderation_status
     or new.moderation_notes is distinct from old.moderation_notes
     or new.moderated_by is distinct from old.moderated_by
     or new.moderated_at is distinct from old.moderated_at
     or new.featured is distinct from old.featured
     or new.featured_until is distinct from old.featured_until
     or new.is_featured is distinct from old.is_featured
     or new.premium is distinct from old.premium
     or new.is_premium is distinct from old.is_premium
     or new.premium_until is distinct from old.premium_until
     or new.is_verified is distinct from old.is_verified
     or new.verified_at is distinct from old.verified_at
     or new.verification_level is distinct from old.verification_level
     or new.seller_id is distinct from old.seller_id then
    raise exception 'These listing fields can only be changed by Propzuri' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists guard_property_moderation_fields on public.properties;
create trigger guard_property_moderation_fields
  before insert or update on public.properties
  for each row execute function public.guard_property_moderation_fields();
