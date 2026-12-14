-- Lawyers upload verification documents after confirming their email (verification page).
-- The 'lawyer-documents' storage bucket the code uses never existed, so uploads always failed.

-- 1. Private bucket: PDFs and photos up to 10 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lawyer-documents', 'lawyer-documents', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- 2. Each lawyer uploads and reads only their own folder ({user id}/...); active staff read all
drop policy if exists "Lawyers upload own verification documents" on storage.objects;
create policy "Lawyers upload own verification documents"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'lawyer-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Lawyers read own verification documents" on storage.objects;
create policy "Lawyers read own verification documents"
  on storage.objects for select to authenticated
  using (bucket_id = 'lawyer-documents' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Staff read lawyer verification documents" on storage.objects;
create policy "Staff read lawyer verification documents"
  on storage.objects for select to authenticated
  using (bucket_id = 'lawyer-documents' and public.is_active_admin());

-- 3. Lawyers cannot approve their own documents: review fields are staff-only
create or replace function public.guard_lawyer_document_review()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_privileged_role() or public.is_active_admin() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.review_notes := null;
  else
    new.status := old.status;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
    new.review_notes := old.review_notes;
    new.lawyer_id := old.lawyer_id;
  end if;
  -- Files must sit in the uploader's own folder
  if split_part(new.file_path, '/', 1) <> auth.uid()::text then
    raise exception 'Upload the file to your own folder';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_lawyer_document_review on public.lawyer_documents;
create trigger guard_lawyer_document_review
  before insert or update on public.lawyer_documents
  for each row execute function public.guard_lawyer_document_review();

-- 4. Starting requirements for Namibia (none existed; editable later under Admin > Countries)
insert into public.country_lawyer_requirements (country_id, document_name, document_key, description, is_required, display_order, max_file_size_mb, accepted_file_types)
select c.id, r.document_name, r.document_key, r.description, r.is_required, r.display_order, 10,
       array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
from public.countries c
cross join (values
  ('Certificate of admission', 'admission_certificate', 'Your admission as a legal practitioner by the High Court of Namibia.', true, 1),
  ('Law Society of Namibia practising certificate', 'practising_certificate', 'Your current practising certificate.', true, 2),
  ('Fidelity Fund certificate', 'fidelity_fund_certificate', 'Your current Fidelity Fund certificate.', true, 3),
  ('ID document', 'id_document', 'Your Namibian ID or passport.', true, 4),
  ('Professional indemnity insurance', 'professional_indemnity', 'If you have cover, the current certificate.', false, 5)
) as r(document_name, document_key, description, is_required, display_order)
where c.code = 'NA'
  and not exists (select 1 from public.country_lawyer_requirements x where x.country_id = c.id);
