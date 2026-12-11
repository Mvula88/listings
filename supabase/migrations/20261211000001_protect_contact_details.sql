-- ============================================================================
-- Protect users' contact details
-- ============================================================================
-- Profiles are readable by everyone (names and photos appear on listings), but
-- they also held every user's email and phone number, so anyone could read
-- them with the public key. Contact details now live in profile_contacts.
--
-- profiles.email and profiles.phone are replaced by computed fields with the
-- same names (functions public.email(profiles) / public.phone(profiles)), so
-- existing queries like profiles(full_name, email) keep working. They return
-- the value only to:
--   * the person themselves
--   * active admins and moderators
--   * someone with a real deal relationship: a confirmed or completed viewing,
--     an accepted offer, or a transaction they are both part of (including the
--     lawyers on that transaction)
--   * the site's own server (service role), e.g. to send notification emails
-- Everyone else gets null. Note: computed fields are not included in
-- select('*'); ask for them by name: select('*, email, phone').
-- ============================================================================

-- 1. Protected table ----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profile_contacts (
  -- Deferred so the sign-up trigger can store contacts in the same statement
  -- that creates the profile
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  email TEXT,
  phone TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.profile_contacts ENABLE ROW LEVEL SECURITY;

-- 2. Copy existing details across ---------------------------------------------
INSERT INTO public.profile_contacts (user_id, email, phone)
SELECT id, email, NULLIF(phone, '') FROM public.profiles
ON CONFLICT (user_id) DO UPDATE SET
  email = COALESCE(EXCLUDED.email, profile_contacts.email),
  phone = COALESCE(EXCLUDED.phone, profile_contacts.phone);

-- 3. Who may see someone's contact details ------------------------------------
CREATE OR REPLACE FUNCTION public.can_see_contact(target UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    -- The site's own server code (service role key)
    COALESCE(current_setting('request.jwt.claims', true)::jsonb ->> 'role', '') = 'service_role'
    OR (auth.uid() IS NOT NULL AND (
      target = auth.uid()
      OR EXISTS (SELECT 1 FROM admin_profiles a WHERE a.id = auth.uid() AND a.is_active)
      OR EXISTS (
        SELECT 1 FROM property_viewings v
        WHERE v.status IN ('confirmed', 'completed')
          AND ((v.buyer_id = auth.uid() AND v.seller_id = target)
            OR (v.seller_id = auth.uid() AND v.buyer_id = target))
      )
      OR EXISTS (
        SELECT 1 FROM property_offers o
        WHERE o.status = 'accepted'
          AND ((o.buyer_id = auth.uid() AND o.seller_id = target)
            OR (o.seller_id = auth.uid() AND o.buyer_id = target))
      )
      OR EXISTS (
        SELECT 1 FROM transactions t
        LEFT JOIN lawyers lb ON lb.id = t.lawyer_buyer_id
        LEFT JOIN lawyers ls ON ls.id = t.lawyer_seller_id
        WHERE auth.uid() IN (t.buyer_id, t.seller_id, lb.profile_id, ls.profile_id)
          AND target IN (t.buyer_id, t.seller_id, lb.profile_id, ls.profile_id)
      )
    ))
$$;

DROP POLICY IF EXISTS "Contact details visible to self, admins and deal partners" ON public.profile_contacts;
CREATE POLICY "Contact details visible to self, admins and deal partners" ON public.profile_contacts
  FOR SELECT USING (public.can_see_contact(user_id));

DROP POLICY IF EXISTS "Users manage their own contact details" ON public.profile_contacts;
CREATE POLICY "Users manage their own contact details" ON public.profile_contacts
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 4. Sign-up: store contact details in profile_contacts -----------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_country_id UUID;
  v_country_id_text TEXT;
BEGIN
  -- Get the country_id from metadata
  v_country_id_text := new.raw_user_meta_data->>'country_id';

  -- Only try to cast if it's not empty and looks like a UUID
  IF v_country_id_text IS NOT NULL
     AND v_country_id_text != ''
     AND length(v_country_id_text) = 36 THEN
    BEGIN
      v_country_id := v_country_id_text::UUID;
    EXCEPTION WHEN OTHERS THEN
      v_country_id := NULL;
    END;
  ELSE
    v_country_id := NULL;
  END IF;

  INSERT INTO public.profiles (id, full_name, user_type, country_id, roles)
  VALUES (
    new.id,
    new.raw_user_meta_data->>'full_name',
    COALESCE(new.raw_user_meta_data->>'user_type', 'buyer'),
    v_country_id,
    ARRAY[COALESCE(new.raw_user_meta_data->>'user_type', 'buyer')]::TEXT[]
  );

  INSERT INTO public.profile_contacts (user_id, email, phone)
  VALUES (new.id, new.email, NULLIF(new.raw_user_meta_data->>'phone', ''))
  ON CONFLICT (user_id) DO UPDATE SET email = EXCLUDED.email, phone = EXCLUDED.phone, updated_at = NOW();

  RETURN new;
EXCEPTION WHEN OTHERS THEN
  -- Log the error but don't fail the auth signup
  RAISE WARNING 'handle_new_user error: %', SQLERRM;
  -- Still try to create a basic profile
  BEGIN
    INSERT INTO public.profiles (id, full_name, user_type, roles)
    VALUES (
      new.id,
      new.raw_user_meta_data->>'full_name',
      COALESCE(new.raw_user_meta_data->>'user_type', 'buyer'),
      ARRAY[COALESCE(new.raw_user_meta_data->>'user_type', 'buyer')]::TEXT[]
    )
    ON CONFLICT (id) DO NOTHING;
    INSERT INTO public.profile_contacts (user_id, email)
    VALUES (new.id, new.email)
    ON CONFLICT (user_id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'handle_new_user fallback error: %', SQLERRM;
  END;
  RETURN new;
END;
$function$;

-- Keep the stored email in step when someone changes their login email
CREATE OR REPLACE FUNCTION public.handle_user_email_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF new.email IS DISTINCT FROM old.email THEN
    UPDATE public.profile_contacts SET email = new.email, updated_at = NOW() WHERE user_id = new.id;
  END IF;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_email_changed ON auth.users;
CREATE TRIGGER on_auth_user_email_changed
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_email_change();

-- 5. Replace the columns with protected computed fields -----------------------
ALTER TABLE public.profiles DROP COLUMN IF EXISTS email;
ALTER TABLE public.profiles DROP COLUMN IF EXISTS phone;

CREATE OR REPLACE FUNCTION public.email(p public.profiles)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.email FROM profile_contacts c WHERE c.user_id = p.id AND public.can_see_contact(p.id)
$$;

CREATE OR REPLACE FUNCTION public.phone(p public.profiles)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT c.phone FROM profile_contacts c WHERE c.user_id = p.id AND public.can_see_contact(p.id)
$$;

GRANT EXECUTE ON FUNCTION public.email(public.profiles) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.phone(public.profiles) TO anon, authenticated, service_role;

-- Tell the API about the new shape
NOTIFY pgrst, 'reload schema';
