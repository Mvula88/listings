-- Follow-ups to the pre-launch security lock-down.
--  1. Pending moderator invitations (with their secret tokens) were readable by anyone.
--     The server now looks a token up itself, and only the server may accept an invitation.
--  2. An approved listing could be rewritten (price, text, address) without a new review.
--     Content edits by the seller now send the listing back to the review queue.
--  3. Anyone could post an approved review on any listing. Reviews now need a real deal on
--     that listing, and a rating from 1 to 5.
--  4. redeem_featured_listing() trusted the user id and day count passed in by the caller.

-- 1 ---------------------------------------------------------------------------------------------
drop policy if exists "Public can verify invite tokens" on public.moderator_invitations;
revoke execute on function public.accept_moderator_invitation(text, uuid) from public, anon, authenticated;

-- 2 ---------------------------------------------------------------------------------------------
create or replace function public.rereview_edited_listing()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if old.status = 'active' and (
       new.title is distinct from old.title
    or new.description is distinct from old.description
    or new.price is distinct from old.price
    or new.currency is distinct from old.currency
    or new.property_type is distinct from old.property_type
    or new.listing_type is distinct from old.listing_type
    or new.bedrooms is distinct from old.bedrooms
    or new.bathrooms is distinct from old.bathrooms
    or new.square_meters is distinct from old.square_meters
    or new.address_line1 is distinct from old.address_line1
    or new.address_line2 is distinct from old.address_line2
    or new.city is distinct from old.city
    or new.province is distinct from old.province
    or new.postal_code is distinct from old.postal_code
    or new.country_id is distinct from old.country_id
    or new.latitude is distinct from old.latitude
    or new.longitude is distinct from old.longitude
  ) then
    new.status := 'pending_review';
    new.moderation_status := 'pending';
    new.moderated_by := null;
    new.moderated_at := null;
  end if;
  return new;
end;
$$;
-- Named to run after guard_property_moderation_fields and require_verified_owner_to_publish
-- (same-event triggers fire in name order), so those checks see the seller's own change.
drop trigger if exists zz_rereview_edited_listing on public.properties;
create trigger zz_rereview_edited_listing before update on public.properties
  for each row execute function public.rereview_edited_listing();

-- 3 ---------------------------------------------------------------------------------------------
create or replace function public.guard_property_review()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if new.rating is null or new.rating < 1 or new.rating > 5 then
    raise exception 'Choose a rating from 1 to 5' using errcode = '22023';
  end if;
  if tg_op = 'INSERT' then
    if not exists (
      select 1 from transactions t
      where t.property_id = new.property_id and t.buyer_id = auth.uid()
        and t.status in ('completed', 'lawyers_selected')
    ) then
      raise exception 'Only a buyer with a deal on this property can review it' using errcode = '42501';
    end if;
    new.verified_purchase := true;
    new.helpful_count := 0;
    new.response_from_seller := null;
    new.response_at := null;
    new.reviewer_id := null;
    new.action := null;
    new.reason := null;
    new.notes := null;
    return new;
  end if;
  if new.property_id is distinct from old.property_id
     or new.user_id is distinct from old.user_id
     or new.status is distinct from old.status
     or new.verified_purchase is distinct from old.verified_purchase
     or new.helpful_count is distinct from old.helpful_count then
    raise exception 'These review fields can only be changed by Propzuri' using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists guard_property_review on public.property_reviews;
create trigger guard_property_review before insert or update on public.property_reviews
  for each row execute function public.guard_property_review();

-- 4 ---------------------------------------------------------------------------------------------
create or replace function public.redeem_featured_listing(user_id_param uuid, property_id_param uuid, days integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  caller uuid := auth.uid();
  points_required integer;
  user_points integer;
  free_listings integer;
begin
  -- The caller only ever redeems their own points, for their own listing
  if caller is null or user_id_param is distinct from caller then
    return jsonb_build_object('success', false, 'error', 'Not allowed');
  end if;
  if days is null or days < 1 or days > 30 then
    return jsonb_build_object('success', false, 'error', 'Choose between 1 and 30 days');
  end if;
  if not exists (select 1 from properties where id = property_id_param and seller_id = caller) then
    return jsonb_build_object('success', false, 'error', 'Listing not found');
  end if;

  points_required := days * 15;

  select points, free_featured_listings into user_points, free_listings
  from referral_rewards where user_id = caller for update;

  if coalesce(free_listings, 0) > 0 then
    update referral_rewards set free_featured_listings = free_featured_listings - 1 where user_id = caller;
    insert into reward_redemptions (user_id, reward_type, points_cost, property_id, status, expires_at)
    values (caller, 'featured_listing', 0, property_id_param, 'active', now() + make_interval(days => days));
    return jsonb_build_object('success', true, 'used_free_listing', true);
  elsif coalesce(user_points, 0) >= points_required then
    update referral_rewards set points = points - points_required where user_id = caller;
    insert into referral_transactions (user_id, points, type, reason, related_property_id)
    values (caller, -points_required, 'redeemed', 'Featured listing for ' || days || ' days', property_id_param);
    insert into reward_redemptions (user_id, reward_type, points_cost, property_id, status, expires_at)
    values (caller, 'featured_listing', points_required, property_id_param, 'active', now() + make_interval(days => days));
    return jsonb_build_object('success', true, 'points_used', points_required);
  end if;
  return jsonb_build_object('success', false, 'error', 'Insufficient points');
end;
$$;
revoke execute on function public.redeem_featured_listing(uuid, uuid, integer) from public, anon;
grant execute on function public.redeem_featured_listing(uuid, uuid, integer) to authenticated;

-- 2b. Adding or removing photos on a live listing also sends it back for review ---------------------
create or replace function public.rereview_listing_photos()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  pid uuid := coalesce(new.property_id, old.property_id);
begin
  -- Security definer, so check the real caller: the app's server and admins don't trigger re-review
  if public.is_active_admin() or auth.uid() is null then
    return null;
  end if;
  update properties
     set status = 'pending_review', moderation_status = 'pending', moderated_by = null, moderated_at = null
   where id = pid and status = 'active' and seller_id = auth.uid();
  return null;
end;
$$;
drop trigger if exists rereview_listing_photos on public.property_images;
create trigger rereview_listing_photos after insert or delete on public.property_images
  for each row execute function public.rereview_listing_photos();
