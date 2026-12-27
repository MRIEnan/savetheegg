-- কে এল, কে খেলল। id ব্রাউজারের এলোমেলো নম্বর, মানুষ চেনার মতো কিছু (IP, ইমেইল) রাখা হয় না
create table visitors (
  id text primary key,
  n bigint generated always as identity,
  first_at timestamptz not null default now(),
  player_id bigint
);
-- একজন একদিনে একবার (বাংলাদেশের দিন)
create table visits (
  day date not null,
  visitor text not null references visitors on delete cascade,
  device text not null check (device in ('phone', 'pc')),
  primary key (day, visitor)
);
-- এক সারি মানে একটা খেলা বা প্রথমবার আসা। ৬০ দিনের পুরোনোগুলো মুছে যায়
create table events (
  id bigint generated always as identity primary key,
  at timestamptz not null,
  visitor text not null references visitors on delete cascade,
  kind text not null check (kind in ('new', 'solo', 'team')),
  level smallint,
  size smallint,
  result text check (result in ('win', 'lose', 'quit'))
);
create index events_at on events (at);
