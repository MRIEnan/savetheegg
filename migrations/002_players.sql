-- Google দিয়ে ঢোকা খেলোয়াড়। Google-এর দেওয়া নাম, ছবি বা ইমেইল কোথাও রাখা হয় না, শুধু অ্যাকাউন্ট চেনার নম্বর
create table players (
  id bigint generated always as identity primary key,
  google_sub text not null unique,
  name text not null check (char_length(name) between 1 and 12),
  who text not null,
  coins integer not null default 0 check (coins >= 0),
  stars jsonb not null default '{}',
  last_sync text,
  created_at timestamptz not null default now(),
  seen_at timestamptz not null default now()
);
-- কুকির আসল মান রাখা হয় না, শুধু তার hash
create table sessions (
  hash text primary key,
  player_id bigint not null references players on delete cascade,
  expires_at timestamptz not null
);
create index sessions_player on sessions (player_id);
-- একা খেলার প্রতিটা শেষ হওয়া লেভেল। eggs: ধরা ভালো ডিম
create table runs (
  id bigint generated always as identity primary key,
  player_id bigint not null references players on delete cascade,
  level smallint not null,
  win boolean not null,
  eggs integer not null check (eggs >= 0),
  stars smallint not null check (stars between 0 and 3),
  seconds real not null,
  ended_at timestamptz not null default now()
);
create index runs_week on runs (ended_at) include (player_id, eggs);
create index runs_player on runs (player_id);
-- দলের খেলায় কে কে ছিল (শুধু যারা ঢুকে খেলেছে)। ফাঁকা মানে সবাই অতিথি, তালিকায় ওঠে না
alter table matches add column team bigint[];
create index matches_team on matches using gin (team) where team is not null;
