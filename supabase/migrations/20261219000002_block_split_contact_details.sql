-- Catch phone numbers and emails sent in pieces ("call me on 081", "321", "4813"):
-- a new chat message is also checked together with the sender's last few messages
-- in the same conversation from the past 30 minutes.

create or replace function public.block_contact_details_messages()
returns trigger
language plpgsql
as $$
declare
  recent text;
begin
  -- Server jobs (no signed-in user) are not checked
  if auth.uid() is null then return new; end if;
  if not (tg_op = 'INSERT' or new.content is distinct from old.content) then return new; end if;
  if public.contact_sharing_allowed(new.sender_id, new.recipient_id) then return new; end if;

  if public.contains_contact_details(new.content) then
    perform public.raise_contact_details_blocked();
  end if;

  -- Only messages with digits or an @ can finish a number or an address
  if new.content ~ '[0-9@]' then
    select string_agg(content, ' ' order by created_at)
      into recent
      from (
        select content, created_at
          from public.messages
         where conversation_id = new.conversation_id
           and sender_id = new.sender_id
           and created_at > now() - interval '30 minutes'
           and (tg_op = 'INSERT' or id <> new.id)
         order by created_at desc
         limit 4
      ) last_messages;
    if recent is not null and public.contains_contact_details(recent || ' ' || new.content) then
      perform public.raise_contact_details_blocked();
    end if;
  end if;

  return new;
end;
$$;
