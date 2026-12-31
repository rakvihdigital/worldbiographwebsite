-- Public applications for a profile. Visitors cannot read or write this table;
-- the server inserts with the service role after its spam and rate checks.
create type application_status as enum ('new', 'approved', 'declined');

create table applications (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default 'WB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  status application_status not null default 'new',
  name text not null check (char_length(btrim(name)) between 2 and 100),
  relationship text not null check (relationship in ('self', 'representative')),
  born partial_date not null, birthplace text not null, role_line text not null,
  professions text[] not null check (cardinality(professions) > 0),
  country char(2) not null references countries (code),
  summary text not null check (char_length(summary) between 40 and 300),
  biography text not null check (char_length(biography) between 100 and 6000),
  source_url text not null check (source_url ~ '^https?://'),
  photo_key text, photo_credit text,
  consented_at timestamptz not null default now(),
  person_id uuid references people (id) on delete set null,
  decided_by uuid references staff (user_id), decided_at timestamptz, reason text,
  created_at timestamptz not null default now(),
  check (photo_key is null or photo_credit is not null)
);
create table application_contacts (application_id uuid primary key references applications (id) on delete cascade, email text not null);

alter table applications enable row level security;
alter table application_contacts enable row level security;
revoke all on applications, application_contacts from anon, authenticated;
grant select on applications, application_contacts to authenticated;
create policy staff_read on applications for select to authenticated using (is_any_staff());
create policy decider_read on application_contacts for select to authenticated using (has_role('reviewer', 'administrator'));

-- Approving creates the person and publishes the first revision in one step.
create function decide_application(app uuid, approve boolean, p_slug text default null, p_reason text default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare a applications; pid uuid; rid uuid; sid uuid;
begin
  if not has_role('reviewer', 'administrator') then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into a from applications where id = app for update;
  if a.status is distinct from 'new' then raise exception 'invalid transition' using errcode = '55000'; end if;
  if approve then
    insert into people (slug) values (p_slug) returning id into pid;
    insert into revisions (person_id, author_id, state, display_name, role_line, summary, biography, born, birthplace, published_at)
      values (pid, null, 'published', a.name, a.role_line, a.summary, jsonb_build_array(jsonb_build_object('heading', 'Life and work', 'text', jsonb_build_array(a.biography))), a.born, a.birthplace, now())
      returning id into rid;
    insert into revision_professions select rid, unnest(a.professions);
    insert into revision_countries values (rid, a.country);
    insert into sources (url, title, publisher, accessed_on) values (a.source_url, 'Reference supplied with the application', substring(a.source_url from '^https?://([^/:]+)'), current_date) returning id into sid;
    insert into citations (revision_id, source_id) values (rid, sid);
    update people set live_revision_id = rid where id = pid;
  elsif coalesce(btrim(p_reason), '') = '' then
    raise exception 'a reason is required' using errcode = '23514';
  end if;
  update applications set status = case when approve then 'approved'::application_status else 'declined' end, person_id = pid, reason = p_reason, decided_by = auth.uid(), decided_at = now() where id = app;
  perform log_event(case when approve then 'approve_application' else 'decline_application' end, app::text);
  return pid;
end $$;
revoke execute on function decide_application(uuid, boolean, text, text) from public, anon;
grant execute on function decide_application(uuid, boolean, text, text) to authenticated;
