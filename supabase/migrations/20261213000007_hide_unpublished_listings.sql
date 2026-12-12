-- "Anyone can read properties" (using true) let anyone read pending, rejected and draft listings,
-- addresses included. Remove it. Public reads stay covered by "Properties are viewable by everyone"
-- (status = 'active' or the owner). Staff get their own read policy; server code that needs more
-- uses the service client after its own checks.
drop policy if exists "Anyone can read properties" on public.properties;

drop policy if exists "Active admins can read all properties" on public.properties;
create policy "Active admins can read all properties"
  on public.properties for select
  to authenticated
  using (public.is_active_admin());
