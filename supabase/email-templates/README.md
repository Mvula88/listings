# Propzuri account emails

Branded templates for Supabase Auth (sign-up, password reset, magic link, email
change, invite, reauthentication). Sent through Resend from Propzuri <info@propzuri.com>
(Supabase > Authentication > SMTP).

Links go to `/auth/confirm` (app/auth/confirm/route.ts), which checks the token,
signs the person in and sends them on (password reset -> /update-password).

To change one: edit the HTML here, then install them again with the Management API
(see install-templates.py), or paste into Supabase > Authentication > Email Templates.
