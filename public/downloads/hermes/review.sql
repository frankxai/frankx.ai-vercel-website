-- One-time setup in a disposable Postgres project. Requires a schema owner
-- with CREATE ROLE. No password is included. Assign the login separately.
begin;
create role lamp_intake nologin;
create schema lamp_private;
revoke all on schema lamp_private from public;
create table lamp_private.review (
  job_id text not null,
  revision integer not null,
  brief jsonb not null,
  received_at timestamptz not null default now(),
  primary key (job_id, revision)
);
revoke all on table lamp_private.review from public, lamp_intake;

-- Only the owner can read the queue. The caller gets a receipt.
create function lamp_private.submit(b jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  job text := b->>'job_id';
  rev integer;
  shot jsonb;
  i integer;
  duration integer := 0;
  prior jsonb;
begin
  if jsonb_typeof(b) is distinct from 'object'
    or octet_length(b::text) > 16384
    or jsonb_typeof(b->'job_id') is distinct from 'string'
    or job !~ '^[a-z][a-z0-9-]{0,47}$'
    or jsonb_typeof(b->'revision') is distinct from 'number'
    or (b->>'revision') !~ '^[1-9][0-9]{0,5}$'
    or (b - array['job_id','revision','subject','constraint','shots']) <> '{}'::jsonb
    or jsonb_typeof(b->'shots') is distinct from 'array'
    or jsonb_typeof(b->'subject') is distinct from 'string'
    or jsonb_typeof(b->'constraint') is distinct from 'string'
    or length(btrim(b->>'subject')) not between 1 and 240
    or length(btrim(b->>'constraint')) not between 1 and 240
    or (b->>'subject') ~ '[[:cntrl:]]' or (b->>'constraint') ~ '[[:cntrl:]]'
  then raise exception 'Invalid brief'; end if;
  rev := (b->>'revision')::integer;
  if jsonb_array_length(b->'shots') <> 3 then raise exception 'Expected three shots'; end if;
  for i in 0..2 loop
    shot := b->'shots'->i;
    if jsonb_typeof(shot) is distinct from 'object'
      or (shot - array['id','seconds','action']) <> '{}'::jsonb
      or (shot->>'id') is distinct from substr('ABC',i+1,1)
      or jsonb_typeof(shot->'action') is distinct from 'string'
      or length(btrim(shot->>'action')) not between 1 and 240
      or (shot->>'action') ~ '[[:cntrl:]]'
      or jsonb_typeof(shot->'seconds') is distinct from 'number'
      or (shot->>'seconds') !~ '^[1-9]$'
    then raise exception 'Invalid shot %', i+1; end if;
    duration := duration + (shot->>'seconds')::integer;
  end loop;
  if duration <> 9 then raise exception 'Expected nine seconds'; end if;

  insert into lamp_private.review(job_id, revision, brief)
  values(job, rev, b) on conflict (job_id, revision) do nothing;
  if found then return 'queued'; end if;

  select r.brief into strict prior from lamp_private.review r
  where r.job_id = job and r.revision = rev;
  if prior = b then return 'duplicate'; end if;
  raise exception 'Revision conflict. Review differences before incrementing revision';
end;
$$;
revoke all on function lamp_private.submit(jsonb) from public;
grant usage on schema lamp_private to lamp_intake;
grant execute on function lamp_private.submit(jsonb) to lamp_intake;
commit;
