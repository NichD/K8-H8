create extension if not exists pgcrypto;
create table if not exists codes(
  code text primary key,
  status text check(status in('new','claimed')) default 'new',
  card_type text,
  created_at timestamptz default now(),
  claimed_by uuid,
  claimed_at timestamptz
);
create table if not exists users(
  id uuid primary key default gen_random_uuid(),
  contact text not null,
  consent boolean not null default false,
  created_at timestamptz default now()
);
create table if not exists claims(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  code text references codes(code),
  piece text,
  prize text,
  created_at timestamptz default now()
);
create index on codes(status);
create index on claims(user_id);
