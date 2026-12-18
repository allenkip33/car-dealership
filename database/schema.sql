-- Safe to run more than once: it only creates what is missing.
-- All amounts are whole numbers in the currency's smallest unit (cents).

create table if not exists cars (
  id            integer generated always as identity primary key,
  make          text not null,
  model         text not null,
  year          integer not null,
  body          text not null check (body in ('sedan','suv','hatchback','coupe','pickup')),
  price         bigint not null check (price > 0),
  mileage_km    integer not null check (mileage_km >= 0),
  fuel          text not null,
  transmission  text not null,
  color_name    text not null,
  color_hex     text not null check (color_hex ~ '^#[0-9a-fA-F]{6}$'),
  description   text not null default '',
  photo_urls    text[] not null default '{}',
  model_url     text,
  status        text not null default 'available' check (status in ('available','reserved','sold','hidden')),
  created_at    timestamptz not null default now()
);

create table if not exists settings (
  id                      integer primary key default 1 check (id = 1),
  deposit_percent         numeric not null default 10 check (deposit_percent between 1 and 90),
  down_payment_percent    numeric not null default 20 check (down_payment_percent between 1 and 90),
  annual_interest_percent numeric not null default 0 check (annual_interest_percent between 0 and 100),
  month_options           integer[] not null default '{12,24,36}',
  hold_days               integer not null default 7 check (hold_days between 1 and 90),
  bank_details            text not null default ''
);
insert into settings (id) values (1) on conflict do nothing;

create table if not exists orders (
  id             uuid primary key default gen_random_uuid(),
  car_id         integer not null references cars(id),
  plan           text not null check (plan in ('full','deposit','installments')),
  months         integer,
  customer_name  text not null,
  customer_email text not null,
  customer_phone text not null,
  extras         jsonb not null,
  price          bigint not null check (price > 0),
  interest       bigint not null check (interest >= 0),
  total          bigint not null check (total > 0),
  status         text not null default 'pending' check (status in ('pending','active','paid','cancelled')),
  hold_until     date,
  created_at     timestamptz not null default now()
);
create index if not exists orders_car on orders(car_id);
-- The database itself refuses to sell one car to two people.
create unique index if not exists one_live_order_per_car on orders(car_id) where status in ('active','paid');

create table if not exists charges (
  id        integer generated always as identity primary key,
  order_id  uuid not null references orders(id),
  seq       integer not null,
  kind      text not null check (kind in ('full','deposit','balance','down_payment','monthly')),
  amount    bigint not null check (amount > 0),
  due_date  date not null,
  status    text not null default 'due' check (status in ('due','paid','cancelled')),
  paid_at   timestamptz,
  unique (order_id, seq)
);

create table if not exists payments (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references orders(id),
  charge_id    integer not null references charges(id),
  method       text not null,
  provider_ref text unique,
  amount       bigint not null check (amount > 0),
  status       text not null default 'pending' check (status in ('pending','succeeded','failed','needs_refund','refunded')),
  note         text not null default '',
  created_at   timestamptz not null default now()
);
create index if not exists payments_order on payments(order_id);

create table if not exists car_requests (
  id         integer generated always as identity primary key,
  name       text not null,
  email      text not null,
  phone      text not null,
  wanted     text not null,
  body       text,
  max_price  bigint,
  min_year   integer,
  notes      text not null default '',
  status     text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

-- Photographer credits for photos from Unsplash, keyed by photo address.
alter table cars add column if not exists photo_credits jsonb not null default '{}';

-- No longer used: 3D stills and the CarImagesAPI model name.
alter table cars drop column if exists preview_url;
alter table cars drop column if exists image_model;

-- The home page photo and its photographer's credit.
alter table settings add column if not exists hero_photo text;
alter table settings add column if not exists hero_credit jsonb;

-- Credit for a 3D model under a Creative Commons licence: title, author and licence, with links.
alter table cars add column if not exists model_credit jsonb;
