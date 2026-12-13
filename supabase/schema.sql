-- EverAfter MVP schema. Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  slug text unique not null,
  event_type text not null default 'Wedding',
  partner_one text not null,
  partner_two text not null,
  event_date date,
  event_time text,
  venue text,
  city text,
  message text,
  theme_id text not null default 'ivory',
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.invitations enable row level security;

-- Public guests can read published invitations only.
create policy "Anyone can view published invitations"
on public.invitations for select
using (published = true);

-- Authenticated owners can create invitations for themselves.
create policy "Owners can create invitations"
on public.invitations for insert
to authenticated
with check (auth.uid() = owner_id);

create policy "Owners can update their invitations"
on public.invitations for update
to authenticated
using (auth.uid() = owner_id)
with check (auth.uid() = owner_id);

create policy "Owners can delete their invitations"
on public.invitations for delete
to authenticated
using (auth.uid() = owner_id);

-- RSVP table for the next implementation milestone.
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  guest_name text not null,
  attending boolean not null,
  guest_count integer not null default 1 check (guest_count between 1 and 20),
  message text,
  created_at timestamptz not null default now()
);
alter table public.rsvps enable row level security;

-- Guests may submit an RSVP. Owners can view responses in a later dashboard.
create policy "Guests can submit RSVPs"
on public.rsvps for insert
with check (true);
