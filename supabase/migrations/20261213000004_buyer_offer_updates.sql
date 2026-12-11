-- Buyers could never accept a counter offer or withdraw an offer: the update policy had no
-- WITH CHECK, so its USING clause (status pending or countered) was also applied to the new
-- row, refusing 'accepted' and 'withdrawn'. Which changes a buyer may make is enforced by the
-- guard_offer_fields trigger (withdraw, or accept a counter at the counter amount).
alter policy "Buyers can update own offers" on public.property_offers
  using (auth.uid() = buyer_id and status::text in ('pending', 'countered'))
  with check (auth.uid() = buyer_id);
