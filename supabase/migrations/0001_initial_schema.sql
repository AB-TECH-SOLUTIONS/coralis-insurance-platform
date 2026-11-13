-- Coralis Insurance Platform — initial schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'agent' check (role in ('owner','admin','manager','agent','viewer')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.insurance_products (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.insurance_products(code,name,active) values
 ('AUTO','Assurance automobile',true),
 ('HEALTH','Assurance santé',false),
 ('HOME','Assurance habitation',false),
 ('MISC','Risques divers',false),
 ('BUSINESS','Assurances entreprises',false)
on conflict (code) do nothing;

create table if not exists public.prospects (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  first_name text,
  last_name text,
  email text,
  city text,
  niu text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.insurance_requests (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  prospect_id uuid references public.prospects(id) on delete set null,
  product_code text not null references public.insurance_products(code),
  phone text not null,
  date_type text not null check (date_type in ('contract_end','desired_start')),
  date_value date not null,
  status text not null default 'new' check (status in ('new','in_review','awaiting_documents','quoted','converted','closed')),
  source text not null default 'website',
  assigned_to uuid references public.profiles(id),
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid references public.prospects(id) on delete cascade,
  registration_number text,
  make text,
  model text,
  fiscal_power text,
  created_at timestamptz not null default now()
);

create table if not exists public.request_documents (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.insurance_requests(id) on delete cascade,
  category text not null default 'other',
  original_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  size_bytes bigint not null,
  source text not null default 'website' check (source in ('website','whatsapp','email','admin')),
  uploaded_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  request_id uuid references public.insurance_requests(id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.prospects enable row level security;
alter table public.insurance_requests enable row level security;
alter table public.request_documents enable row level security;
alter table public.vehicles enable row level security;
alter table public.activity_logs enable row level security;
alter table public.insurance_products enable row level security;

-- No anonymous table access. Public submissions are written only by the server API
-- using the server-only service role key. Admin policies are added with the admin module.
create policy "authenticated users can read active products"
on public.insurance_products for select to authenticated
using (active = true);

-- Create a PRIVATE Storage bucket named prospect-documents in Supabase dashboard.
-- Do not add public read policies for this bucket.