
-- CORALIS PLATFORM
-- Migration 0002 : permissions et sécurité RLS

-- =====================================================
-- 1. Fonction centrale de vérification des rôles
-- =====================================================

create or replace function public.has_any_role(required_roles text[])
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.active = true
      and p.role = any(required_roles)
  );
$$;

revoke all on function public.has_any_role(text[]) from public;
grant execute on function public.has_any_role(text[]) to authenticated;


-- =====================================================
-- 2. PROFILES : gestion des collaborateurs
-- =====================================================

drop policy if exists "profiles_read_own_or_admin" on public.profiles;
create policy "profiles_read_own_or_admin"
on public.profiles
for select
to authenticated
using (
  id = auth.uid()
  or public.has_any_role(array['owner', 'admin'])
);

drop policy if exists "profiles_insert_by_admin" on public.profiles;
create policy "profiles_insert_by_admin"
on public.profiles
for insert
to authenticated
with check (
  public.has_any_role(array['owner'])
  or (
    public.has_any_role(array['admin'])
    and role <> 'owner'
  )
);

drop policy if exists "profiles_update_by_admin" on public.profiles;
create policy "profiles_update_by_admin"
on public.profiles
for update
to authenticated
using (
  public.has_any_role(array['owner'])
  or (
    public.has_any_role(array['admin'])
    and role <> 'owner'
  )
)
with check (
  public.has_any_role(array['owner'])
  or (
    public.has_any_role(array['admin'])
    and role <> 'owner'
  )
);

drop policy if exists "profiles_delete_by_admin" on public.profiles;
create policy "profiles_delete_by_admin"
on public.profiles
for delete
to authenticated
using (
  public.has_any_role(array['owner'])
  or (
    public.has_any_role(array['admin'])
    and role <> 'owner'
  )
);


-- =====================================================
-- 3. PROSPECTS
-- =====================================================

drop policy if exists "prospects_read" on public.prospects;
create policy "prospects_read"
on public.prospects
for select
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent', 'viewer'])
);

drop policy if exists "prospects_insert" on public.prospects;
create policy "prospects_insert"
on public.prospects
for insert
to authenticated
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "prospects_update" on public.prospects;
create policy "prospects_update"
on public.prospects
for update
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
)
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "prospects_delete" on public.prospects;
create policy "prospects_delete"
on public.prospects
for delete
to authenticated
using (
  public.has_any_role(array['owner', 'admin'])
);


-- =====================================================
-- 4. INSURANCE REQUESTS
-- =====================================================

drop policy if exists "requests_read" on public.insurance_requests;
create policy "requests_read"
on public.insurance_requests
for select
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent', 'viewer'])
);

drop policy if exists "requests_insert" on public.insurance_requests;
create policy "requests_insert"
on public.insurance_requests
for insert
to authenticated
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "requests_update" on public.insurance_requests;
create policy "requests_update"
on public.insurance_requests
for update
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
)
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "requests_delete" on public.insurance_requests;
create policy "requests_delete"
on public.insurance_requests
for delete
to authenticated
using (
  public.has_any_role(array['owner', 'admin'])
);


-- =====================================================
-- 5. VEHICLES
-- =====================================================

drop policy if exists "vehicles_read" on public.vehicles;
create policy "vehicles_read"
on public.vehicles
for select
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent', 'viewer'])
);

drop policy if exists "vehicles_insert" on public.vehicles;
create policy "vehicles_insert"
on public.vehicles
for insert
to authenticated
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "vehicles_update" on public.vehicles;
create policy "vehicles_update"
on public.vehicles
for update
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
)
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "vehicles_delete" on public.vehicles;
create policy "vehicles_delete"
on public.vehicles
for delete
to authenticated
using (
  public.has_any_role(array['owner', 'admin'])
);


-- =====================================================
-- 6. REQUEST DOCUMENTS : métadonnées des documents
-- =====================================================

drop policy if exists "documents_read" on public.request_documents;
create policy "documents_read"
on public.request_documents
for select
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent', 'viewer'])
);

drop policy if exists "documents_insert" on public.request_documents;
create policy "documents_insert"
on public.request_documents
for insert
to authenticated
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "documents_update" on public.request_documents;
create policy "documents_update"
on public.request_documents
for update
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
)
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

drop policy if exists "documents_delete" on public.request_documents;
create policy "documents_delete"
on public.request_documents
for delete
to authenticated
using (
  public.has_any_role(array['owner', 'admin'])
);


-- =====================================================
-- 7. ACTIVITY LOGS : journal des actions
-- =====================================================

drop policy if exists "activity_logs_read" on public.activity_logs;
create policy "activity_logs_read"
on public.activity_logs
for select
to authenticated
using (
  public.has_any_role(array['owner', 'admin', 'manager'])
);

drop policy if exists "activity_logs_insert" on public.activity_logs;
create policy "activity_logs_insert"
on public.activity_logs
for insert
to authenticated
with check (
  public.has_any_role(array['owner', 'admin', 'manager', 'agent'])
);

-- Aucun droit UPDATE ou DELETE pour les collaborateurs.


-- =====================================================
-- 8. INSURANCE PRODUCTS : gestion des produits
-- =====================================================

drop policy if exists "products_manage_by_admin" on public.insurance_products;
create policy "products_manage_by_admin"
on public.insurance_products
for all
to authenticated
using (
  public.has_any_role(array['owner', 'admin'])
)
with check (
  public.has_any_role(array['owner', 'admin'])
);
