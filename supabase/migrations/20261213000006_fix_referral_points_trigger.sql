-- Choosing conveyancers or completing a deal failed for everyone: this trigger looked up
-- profiles.referred_by, a column that does not exist. Who referred whom is in the referrals
-- table. It also ran as the user, who may not write reward tables, so it is now security definer.
create or replace function public.award_points_on_transaction()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_referrer uuid;
begin
  if new.buyer_id is null then
    return new;
  end if;

  select r.referrer_id into v_referrer
  from referrals r
  where r.referee_id = new.buyer_id
  order by r.created_at
  limit 1;

  -- Points only for the buyer's first deal that reaches this stage
  if v_referrer is not null
     and (select count(*) from transactions
          where buyer_id = new.buyer_id and status in ('completed', 'lawyers_selected')) = 1 then
    perform award_referral_points(v_referrer, new.buyer_id, 50, 'Referral completed first transaction');
  end if;

  return new;
end;
$$;
