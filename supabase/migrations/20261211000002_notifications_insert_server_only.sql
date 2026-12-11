-- Only the site's own server code may create notifications.
-- Before, anyone (even without logging in) could insert a notification for any
-- user. Notifications are now created by lib/notifications/create.ts with the
-- service role, which also emails them, so a public insert rule would let
-- strangers plant fake notifications.
DROP POLICY IF EXISTS notifications_insert ON public.notifications;
