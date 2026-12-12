-- Open chats listen for new messages and read receipts through Supabase Realtime, but the
-- messages table was never added to the supabase_realtime publication, so nothing arrived until
-- the page was refreshed. RLS still applies: each person only receives rows they can select.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'
  ) then
    alter publication supabase_realtime add table public.messages;
  end if;
end $$;
