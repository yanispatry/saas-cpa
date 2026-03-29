-- LinkForge schema for Supabase PostgreSQL
-- Execute this in Supabase SQL Editor.

begin;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'Role') then
    create type public."Role" as enum ('USER', 'ADMIN');
  end if;
end $$;

do $$
begin
  if not exists (select 1 from pg_type where typname = 'MonetizationLevel') then
    create type public."MonetizationLevel" as enum ('EASY', 'MODERATE', 'BEST');
  end if;
end $$;

create table if not exists public."User" (
  id text primary key,
  name text,
  email text not null unique,
  "passwordHash" text not null,
  role public."Role" not null default 'USER',
  "isBlocked" boolean not null default false,
  balance double precision not null default 0,
  image text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

alter table public."User"
  add column if not exists balance double precision not null default 0;

create table if not exists public."Link" (
  id text primary key,
  "userId" text not null,
  title text,
  niche text,
  "affSub" text unique,
  "affSub2" text,
  "destinationUrl" text not null,
  slug text not null unique,
  "monetizationLevel" public."MonetizationLevel" not null default 'EASY',
  "actionsRequired" integer not null default 2,
  clicks integer not null default 0,
  "revenueEstimate" double precision not null default 0,
  "createdAt" timestamptz not null default now(),
  constraint "Link_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete cascade on update cascade
);

create index if not exists "Link_userId_idx" on public."Link"("userId");

alter table public."Link"
  add column if not exists "monetizationLevel" public."MonetizationLevel" not null default 'EASY';

alter table public."Link"
  add column if not exists "actionsRequired" integer not null default 2;

alter table public."Link"
  add column if not exists title text;

alter table public."Link"
  add column if not exists niche text;

alter table public."Link"
  add column if not exists "affSub" text;

alter table public."Link"
  add column if not exists "affSub2" text;

create unique index if not exists "Link_affSub_key" on public."Link"("affSub");

create table if not exists public."ClickEvent" (
  id text primary key,
  "linkId" text not null,
  ip text,
  "userAgent" text,
  "createdAt" timestamptz not null default now(),
  constraint "ClickEvent_linkId_fkey"
    foreign key ("linkId") references public."Link"(id)
    on delete cascade on update cascade
);

create index if not exists "ClickEvent_linkId_idx" on public."ClickEvent"("linkId");

create table if not exists public."PasswordResetToken" (
  id text primary key,
  "userId" text not null,
  token text not null unique,
  "expiresAt" timestamptz not null,
  "createdAt" timestamptz not null default now(),
  constraint "PasswordResetToken_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete cascade on update cascade
);

create table if not exists public."Account" (
  id text primary key,
  "userId" text not null,
  type text not null,
  provider text not null,
  "providerAccountId" text not null,
  refresh_token text,
  access_token text,
  expires_at integer,
  token_type text,
  scope text,
  id_token text,
  session_state text,
  constraint "Account_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete cascade on update cascade
);

create unique index if not exists "Account_provider_providerAccountId_key"
  on public."Account"(provider, "providerAccountId");

create table if not exists public."Session" (
  id text primary key,
  "sessionToken" text not null unique,
  "userId" text not null,
  expires timestamptz not null,
  constraint "Session_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete cascade on update cascade
);

create table if not exists public."VerificationToken" (
  identifier text not null,
  token text not null unique,
  expires timestamptz not null
);

create table if not exists public."Conversion" (
  id text primary key,
  "userId" text not null,
  "linkId" text,
  "offerId" text,
  "transactionId" text not null unique,
  status text not null default 'approved',
  payout double precision not null,
  "saleAmount" double precision,
  "affSub" text,
  "affClickId" text,
  source text not null default 'postback',
  "rawPayload" jsonb,
  "createdAt" timestamptz not null default now(),
  constraint "Conversion_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete cascade on update cascade,
  constraint "Conversion_linkId_fkey"
    foreign key ("linkId") references public."Link"(id)
    on delete set null on update cascade
);

create index if not exists "Conversion_userId_idx" on public."Conversion"("userId");
create index if not exists "Conversion_linkId_idx" on public."Conversion"("linkId");

create table if not exists public."PostbackEvent" (
  id text primary key,
  "userId" text,
  "transactionId" text,
  "offerId" text,
  "affSub" text,
  "affClickId" text,
  payout double precision,
  status text not null,
  reason text,
  ip text,
  "rawPayload" jsonb,
  "createdAt" timestamptz not null default now(),
  constraint "PostbackEvent_userId_fkey"
    foreign key ("userId") references public."User"(id)
    on delete set null on update cascade
);

create index if not exists "PostbackEvent_status_idx" on public."PostbackEvent"(status);
create index if not exists "PostbackEvent_createdAt_idx" on public."PostbackEvent"("createdAt");

create unique index if not exists "VerificationToken_identifier_token_key"
  on public."VerificationToken"(identifier, token);

-- Keep updatedAt in sync for User table updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new."updatedAt" = now();
  return new;
end;
$$;

drop trigger if exists trg_user_updated_at on public."User";
create trigger trg_user_updated_at
before update on public."User"
for each row
execute function public.set_updated_at();

commit;
