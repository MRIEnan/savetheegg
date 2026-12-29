-- মালিকের পাতা: অতিথির গেমের নাম আর অগ্রগতি, প্রতিটা খেলার ফল, আমন্ত্রণের লিংক, আর মোছার আগের কপি
alter table visitors add column name text check (char_length(name) between 1 and 12), add column who text, add column coins integer, add column stars smallint, add column level smallint, add column seen_at timestamptz not null default now();
update visitors v set seen_at = coalesce((select max(at) from events where visitor = v.id), v.first_at);
-- acc: অ্যাকাউন্টে ঢুকে খেলা, তার ফল runs/matches-এও আছে, তাই যোগ করার সময় দুবার গোনা যাবে না
alter table events add column eggs integer, add column broken integer, add column stars smallint, add column seconds real, add column acc boolean not null default false;
update events e set acc = true from visitors v where v.id = e.visitor and v.player_id is not null;
create index events_visitor on events (visitor);
-- লিংকের আসল কোড রাখা হয় না, শুধু তার hash
create table invites (
  id bigint generated always as identity primary key,
  hash text not null unique,
  name text not null check (char_length(name) between 1 and 12),
  who text not null,
  coins integer not null check (coins between 0 and 10000),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  player_id bigint references players on delete set null
);
-- মোছা সারিগুলোর কপি, ৭ দিন থাকে
create table backups (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  what text not null,
  data jsonb not null,
  restored_at timestamptz
);
create table admin_log (id bigint generated always as identity primary key, at timestamptz not null default now(), what text not null);
-- wipe: শেষ কবে সবার অগ্রগতি মোছা হয়েছে (ms)। এর আগের অতিথি-অগ্রগতি ব্রাউজার নিজে মুছে ফেলে
create table settings (key text primary key, value text not null);
