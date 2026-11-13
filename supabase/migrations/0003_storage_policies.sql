
-- CORALIS PLATFORM
-- Migration 0003 : sécurité du stockage des documents

-- 1. Consultation des documents
create policy "documents_storage_read"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'prospect-documents'
  and public.has_any_role(
    array['owner','admin','manager','agent','viewer']
  )
);

-- 2. Ajout de documents
-- Le dossier doit correspondre à une demande existante.
create policy "documents_storage_insert"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'prospect-documents'
  and public.has_any_role(
    array['owner','admin','manager','agent']
  )
  and coalesce(
    (storage.foldername(name))[1] ~*
    '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$',
    false
  )
  and exists (
    select 1
    from public.insurance_requests r
    where r.id::text = (storage.foldername(name))[1]
  )
);

-- 3. Suppression de documents
create policy "documents_storage_delete"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'prospect-documents'
  and public.has_any_role(
    array['owner','admin']
  )
);
