-- শেষ হওয়া প্রতিটা দলের খেলা এক সারি। crew: [{name, who, got, title}], অতিথিদের শুধু গেমের নাম
create table matches (
  id bigint generated always as identity primary key,
  ended_at timestamptz not null default now(),
  size smallint not null check (size between 2 and 5),
  round integer not null,
  win boolean not null,
  saved integer not null check (saved >= 0),
  goal integer not null,
  broken integer not null check (broken >= 0),
  seconds real not null,
  crew jsonb not null
);
create index matches_week on matches (size, ended_at);
