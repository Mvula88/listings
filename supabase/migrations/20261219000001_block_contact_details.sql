-- Keep conversations on Propzuri until there is a real deal.
-- Phone numbers (Namibian MTC, TN Mobile, Paratus and landlines, plus long foreign numbers)
-- and email addresses can't be written in chats, enquiries, offers or viewing requests
-- until an offer between the two people is accepted. Chats with conveyancers and
-- Propzuri staff are never blocked. Listing titles and descriptions never allow them.

create or replace function public.contains_contact_details(t text)
returns boolean
language plpgsql
immutable
as $$
declare
  s text;
begin
  if t is null or t = '' then
    return false;
  end if;
  s := lower(t);

  -- Email addresses, also written as "john at gmail dot com" or with brackets
  if s ~ '[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}' then return true; end if;
  if s ~ '[a-z0-9._-]+\s*[\(\[\{]?\s*(@|\mat\M)\s*[\)\]\}]?\s*[a-z0-9-]+\s*[\(\[\{]?\s*(\.|\mdot\M)\s*[\)\]\}]?\s*(com|na|net|org|co|za|io|info|me|biz)\M' then return true; end if;
  if s ~ '\m(gmail|yahoo|hotmail|outlook|icloud|ymail)\M' then return true; end if;

  -- Join digits split by spaces, dashes, dots, brackets, slashes or commas
  s := regexp_replace(s, '(\d)[\s\-.()/,]+(?=[\d])', '\1', 'g');
  -- Prices are not phone numbers: drop amounts written with a currency
  s := regexp_replace(s, '(^|[^a-z])(n\$|nad|zar|usd|eur|gbp|r|\$|€|£)\s?\d+', '\1 ', 'g');

  -- Namibia with the country code: +264 / 264 / 00264, then 6x or 8x
  if s ~ '(\+|00)?264[68]\d{6,8}' then return true; end if;
  -- Namibia written nationally: 081..., 085..., 083..., 061..., 064...
  if s ~ '(^|[^\d])0[68]\d{6,8}($|[^\d])' then return true; end if;
  -- Mobile without the leading 0: 81 234 5678, 85..., 83..., 60...
  if s ~ '(^|[^\d])(8\d|60)\d{7}($|[^\d])' then return true; end if;
  -- Foreign numbers: a plus and 9 or more digits, or any run of 10 or more digits
  if s ~ '\+\d{9,}' then return true; end if;
  if s ~ '(^|[^\d])\d{10,}($|[^\d])' then return true; end if;

  return false;
end;
$$;

-- Two people may swap numbers once they have a deal, or when one of them is a
-- conveyancer or Propzuri staff.
create or replace function public.contact_sharing_allowed(a uuid, b uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    exists (select 1 from lawyers where profile_id in (a, b))
    or exists (select 1 from admin_profiles where id in (a, b) and is_active)
    or exists (
      select 1 from transactions
      where status <> 'cancelled'
        and ((buyer_id = a and seller_id = b) or (buyer_id = b and seller_id = a))
    )
    or exists (
      select 1 from property_offers
      where status = 'accepted'
        and ((buyer_id = a and seller_id = b) or (buyer_id = b and seller_id = a))
    )
$$;

create or replace function public.raise_contact_details_blocked(listing boolean default false)
returns void
language plpgsql
as $$
begin
  if listing then
    raise exception 'CONTACT_DETAILS_BLOCKED_LISTING: Listings can''t include phone numbers or email addresses. Buyers contact you through Propzuri.'
      using errcode = 'P0001';
  end if;
  raise exception 'CONTACT_DETAILS_BLOCKED: For your safety, phone numbers and email addresses can''t be shared until an offer is accepted.'
    using errcode = 'P0001';
end;
$$;

-- Chat messages
create or replace function public.block_contact_details_messages()
returns trigger
language plpgsql
as $$
begin
  -- Server jobs (no signed-in user) are not checked
  if auth.uid() is null then return new; end if;
  if (tg_op = 'INSERT' or new.content is distinct from old.content)
     and public.contains_contact_details(new.content)
     and not public.contact_sharing_allowed(new.sender_id, new.recipient_id) then
    perform public.raise_contact_details_blocked();
  end if;
  return new;
end;
$$;

drop trigger if exists block_contact_details on public.messages;
create trigger block_contact_details
  before insert or update of content on public.messages
  for each row execute function public.block_contact_details_messages();

-- Enquiries
create or replace function public.block_contact_details_inquiries()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then return new; end if;
  if (tg_op = 'INSERT' or new.message is distinct from old.message)
     and public.contains_contact_details(new.message)
     and not public.contact_sharing_allowed(new.buyer_id, new.seller_id) then
    perform public.raise_contact_details_blocked();
  end if;
  return new;
end;
$$;

drop trigger if exists block_contact_details on public.inquiries;
create trigger block_contact_details
  before insert or update of message on public.inquiries
  for each row execute function public.block_contact_details_inquiries();

-- Offers: the buyer's message and conditions, the counter message and the seller's reply
create or replace function public.block_contact_details_offers()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then return new; end if;
  if public.contact_sharing_allowed(new.buyer_id, new.seller_id) then return new; end if;
  if (tg_op = 'INSERT' or new.message is distinct from old.message) and public.contains_contact_details(new.message)
     or (tg_op = 'INSERT' or new.conditions is distinct from old.conditions) and public.contains_contact_details(new.conditions)
     or (tg_op = 'INSERT' or new.counter_message is distinct from old.counter_message) and public.contains_contact_details(new.counter_message)
     or (tg_op = 'INSERT' or new.seller_response is distinct from old.seller_response) and public.contains_contact_details(new.seller_response) then
    perform public.raise_contact_details_blocked();
  end if;
  return new;
end;
$$;

drop trigger if exists block_contact_details on public.property_offers;
create trigger block_contact_details
  before insert or update on public.property_offers
  for each row execute function public.block_contact_details_offers();

-- Viewing requests and replies
create or replace function public.block_contact_details_viewings()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then return new; end if;
  if public.contact_sharing_allowed(new.buyer_id, new.seller_id) then return new; end if;
  if (tg_op = 'INSERT' or new.buyer_message is distinct from old.buyer_message) and public.contains_contact_details(new.buyer_message)
     or (tg_op = 'INSERT' or new.seller_response is distinct from old.seller_response) and public.contains_contact_details(new.seller_response)
     or (tg_op = 'INSERT' or new.cancellation_reason is distinct from old.cancellation_reason) and public.contains_contact_details(new.cancellation_reason) then
    perform public.raise_contact_details_blocked();
  end if;
  return new;
end;
$$;

drop trigger if exists block_contact_details on public.property_viewings;
create trigger block_contact_details
  before insert or update on public.property_viewings
  for each row execute function public.block_contact_details_viewings();

-- Listings: title and description
create or replace function public.block_contact_details_properties()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is null then return new; end if;
  if (tg_op = 'INSERT' or new.title is distinct from old.title) and public.contains_contact_details(new.title)
     or (tg_op = 'INSERT' or new.description is distinct from old.description) and public.contains_contact_details(new.description) then
    perform public.raise_contact_details_blocked(true);
  end if;
  return new;
end;
$$;

drop trigger if exists block_contact_details on public.properties;
create trigger block_contact_details
  before insert or update of title, description on public.properties
  for each row execute function public.block_contact_details_properties();
