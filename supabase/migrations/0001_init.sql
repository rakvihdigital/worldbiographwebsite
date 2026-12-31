-- WorldBiograph core schema.
-- Rules held by the database itself:
--   * visitors can read only a person's live revision
--   * only drafts can be edited; submitted and approved content is frozen
--   * nobody can approve their own revision
--   * state changes happen only through the functions at the end of this file

create extension if not exists pg_trgm;

create type staff_role as enum ('administrator', 'editor', 'reviewer');
create type revision_state as enum ('draft', 'in_review', 'approved', 'scheduled', 'published');
create type request_type as enum ('correction', 'removal', 'representative', 'copyright', 'general');
create type request_status as enum ('new', 'assigned', 'resolved', 'rejected');

-- Year, year-month or full date, and always a real one.
create function is_partial_date(d text) returns boolean language plpgsql immutable as $$
begin
  if d !~ '^\d{4}(-\d{2}(-\d{2})?)?$' then return false; end if;
  perform make_date(left(d, 4)::int, coalesce(nullif(substr(d, 6, 2), ''), '1')::int, coalesce(nullif(substr(d, 9, 2), ''), '1')::int);
  return true;
exception when others then return false;
end $$;
create domain partial_date as text check (value is null or is_partial_date(value));

-- ---------------------------------------------------------------- staff
create table staff (
  user_id uuid primary key references auth.users (id) on delete restrict,
  display_name text not null,
  time_zone text not null default 'Asia/Kolkata',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table staff_roles (
  user_id uuid not null references staff (user_id) on delete cascade,
  role staff_role not null,
  primary key (user_id, role)
);

-- True only for active staff who signed in with a second factor.
create function has_role(variadic wanted staff_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2' and exists (
    select 1 from staff s join staff_roles r using (user_id)
    where s.user_id = auth.uid() and s.active and r.role = any (wanted))
$$;

-- ---------------------------------------------------------------- people
create table professions (slug text primary key, name text not null, plural text not null, intro text not null default '');
create table countries (code char(2) primary key, slug text not null unique, name text not null, intro text not null default '');

create table people (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  live_revision_id uuid,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);
create table redirects (
  old_path text primary key,
  person_id uuid not null references people (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table revisions (
  id uuid primary key default gen_random_uuid(),
  person_id uuid not null references people (id) on delete cascade,
  version int not null default 1,
  base_revision_id uuid references revisions (id),
  author_id uuid references staff (user_id) default auth.uid(),
  state revision_state not null default 'draft',
  locale text not null default 'en',
  display_name text not null check (btrim(display_name) <> ''),
  local_name text, local_name_lang text,
  role_line text not null default '',
  summary text not null default '',
  biography jsonb not null default '[]',
  born partial_date, died partial_date,
  birthplace text, nationality text, professional_location text,
  official_links jsonb not null default '[]',
  seo_title text, seo_description text,
  review_due_at timestamptz,
  publish_at timestamptz,
  published_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (person_id, version),
  check (born is null or died is null or left(died, least(length(born), length(died))) >= left(born, least(length(born), length(died))))
);
alter table people add foreign key (live_revision_id) references revisions (id);
-- One working copy per person.
create unique index one_working_copy on revisions (person_id) where state <> 'published';
create index revisions_name_trgm on revisions using gin (display_name gin_trgm_ops);
create index revisions_fts on revisions using gin (to_tsvector('simple', display_name || ' ' || role_line || ' ' || summary));

create table revision_aliases (id uuid primary key default gen_random_uuid(), revision_id uuid not null references revisions (id) on delete cascade, alias text not null, script text);
create index aliases_trgm on revision_aliases using gin (alias gin_trgm_ops);
create table revision_professions (revision_id uuid references revisions (id) on delete cascade, profession text references professions (slug) on update cascade, primary key (revision_id, profession));
create table revision_countries (revision_id uuid references revisions (id) on delete cascade, country char(2) references countries (code), primary key (revision_id, country));

create table entries (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references revisions (id) on delete cascade,
  type text not null, -- office, credit, honour, event, education, or an admin-defined section
  title text not null,
  role text, organisation text, medium text, language text, description text,
  jurisdiction text, constituency text, party text, election_year int, election_result text,
  start_date partial_date, end_date partial_date,
  sort_order int not null default 0,
  check (start_date is null or end_date is null or left(end_date, least(length(start_date), length(end_date))) >= left(start_date, least(length(start_date), length(end_date))))
);

create table sources (id uuid primary key default gen_random_uuid(), url text not null, title text not null, publisher text not null, accessed_on date not null);
create table citations (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references revisions (id) on delete cascade,
  source_id uuid not null references sources (id),
  entry_id uuid references entries (id) on delete cascade,
  field text,
  cited_value text
);

create table assets (
  id uuid primary key default gen_random_uuid(),
  storage_key text not null unique, mime_type text not null, width int, height int,
  rights_holder text not null, permitted_use text not null, source_url text, expires_at timestamptz,
  created_at timestamptz not null default now()
);
create table asset_usages (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references revisions (id) on delete cascade,
  asset_id uuid not null references assets (id),
  kind text not null default 'portrait' check (kind in ('portrait', 'gallery')),
  caption text, alt_text text not null, focal_x numeric not null default 50 check (focal_x between 0 and 100), focal_y numeric not null default 20 check (focal_y between 0 and 100),
  sort_order int not null default 0
);
create table video_embeds (id uuid primary key default gen_random_uuid(), revision_id uuid not null references revisions (id) on delete cascade, url text not null check (url ~ '^https://(www\.youtube-nocookie\.com|player\.vimeo\.com)/'), title text not null, sort_order int not null default 0);
create table audience_snapshots (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references revisions (id) on delete cascade,
  platform text not null, period text not null, metric text not null, segment text not null,
  percentage numeric not null check (percentage between 0 and 100), provenance text not null
);

-- ---------------------------------------------------------------- editorial content
create table stories (id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, dek text not null default '', byline text not null, body jsonb not null default '[]', state revision_state not null default 'draft', author_id uuid references staff (user_id) default auth.uid(), published_at timestamptz);
create table story_people (story_id uuid references stories (id) on delete cascade, person_id uuid references people (id) on delete cascade, position int not null default 0, primary key (story_id, person_id));
create table collections (id uuid primary key default gen_random_uuid(), slug text not null unique, title text not null, intro text not null default '', visible boolean not null default false);
create table collection_people (collection_id uuid references collections (id) on delete cascade, person_id uuid references people (id) on delete cascade, position int not null default 0, primary key (collection_id, person_id));
create table home_blocks (type text primary key, position int not null, visible boolean not null default true, target_ids uuid[] not null default '{}');

-- ---------------------------------------------------------------- private operations
create table requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique default 'WB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)),
  type request_type not null, profile_url text, message text not null, evidence_url text,
  status request_status not null default 'new', assignee_id uuid references staff (user_id), linked_revision_id uuid references revisions (id),
  created_at timestamptz not null default now(), closed_at timestamptz
);
create table request_contacts (request_id uuid primary key references requests (id) on delete cascade, email text not null);
create table request_notes (id uuid primary key default gen_random_uuid(), request_id uuid not null references requests (id) on delete cascade, author_id uuid references staff (user_id) default auth.uid(), body text not null, created_at timestamptz not null default now());
create table review_decisions (id uuid primary key default gen_random_uuid(), revision_id uuid not null references revisions (id) on delete cascade, reviewer_id uuid not null references staff (user_id), decision text not null check (decision in ('approved', 'returned')), reason text, decided_at timestamptz not null default now());
create table audit_events (id bigint generated always as identity primary key, actor_id uuid default auth.uid(), action text not null, target text not null, detail jsonb not null default '{}', at timestamptz not null default now());

-- ---------------------------------------------------------------- row level security
create function is_live(rev uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from people p where p.live_revision_id = rev and p.archived_at is null) $$;
create function can_edit(rev uuid) returns boolean language sql stable security definer set search_path = public as
$$ select has_role('editor') and exists (select 1 from revisions r where r.id = rev and r.state = 'draft' and r.author_id = auth.uid()) $$;
create function is_any_staff() returns boolean language sql stable as $$ select has_role('administrator', 'editor', 'reviewer') $$;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table %I enable row level security', t);
    execute format('revoke all on %I from anon, authenticated', t);
    execute format('grant select on %I to authenticated', t);
    execute format('create policy staff_read on %I for select to authenticated using (is_any_staff())', t);
  end loop;
  -- Rows that belong to a revision: public when live, editable while a draft.
  foreach t in array array['revision_aliases', 'revision_professions', 'revision_countries', 'entries', 'citations', 'video_embeds', 'audience_snapshots', 'asset_usages'] loop
    execute format('grant select on %I to anon', t);
    execute format('grant insert, update, delete on %I to authenticated', t);
    execute format('create policy live_read on %I for select to anon, authenticated using (is_live(revision_id))', t);
    execute format('create policy draft_insert on %I for insert to authenticated with check (can_edit(revision_id))', t);
    execute format('create policy draft_update on %I for update to authenticated using (can_edit(revision_id)) with check (can_edit(revision_id))', t);
    execute format('create policy draft_delete on %I for delete to authenticated using (can_edit(revision_id))', t);
  end loop;
  foreach t in array array['professions', 'countries'] loop
    execute format('grant select on %I to anon', t);
    execute format('grant insert, update, delete on %I to authenticated', t);
    execute format('create policy anyone_read on %I for select to anon, authenticated using (true)', t);
    execute format('create policy admin_write on %I for all to authenticated using (has_role(''administrator'')) with check (has_role(''administrator''))', t);
  end loop;
  foreach t in array array['collections', 'collection_people', 'home_blocks'] loop
    execute format('grant insert, update, delete on %I to authenticated', t);
    execute format('create policy reviewer_write on %I for all to authenticated using (has_role(''reviewer'')) with check (has_role(''reviewer''))', t);
  end loop;
  foreach t in array array['staff', 'staff_roles'] loop
    execute format('grant insert, update, delete on %I to authenticated', t);
    execute format('create policy admin_write on %I for all to authenticated using (has_role(''administrator'')) with check (has_role(''administrator''))', t);
  end loop;
end $$;

grant select on people, revisions, redirects, sources, assets, stories, story_people, collections, collection_people, home_blocks to anon;
create policy live_read on people for select to anon, authenticated using (live_revision_id is not null and archived_at is null);
create policy live_read on revisions for select to anon, authenticated using (is_live(id));
create policy live_read on redirects for select to anon, authenticated using (exists (select 1 from people p where p.id = person_id));
create policy live_read on sources for select to anon, authenticated using (exists (select 1 from citations c where c.source_id = sources.id and is_live(c.revision_id)));
create policy live_read on assets for select to anon, authenticated using ((expires_at is null or expires_at > now()) and exists (select 1 from asset_usages u where u.asset_id = assets.id and is_live(u.revision_id)));
create policy live_read on stories for select to anon, authenticated using (state = 'published' and published_at <= now());
create policy live_read on story_people for select to anon, authenticated using (exists (select 1 from stories s where s.id = story_id) and exists (select 1 from people p where p.id = person_id));
create policy live_read on collections for select to anon, authenticated using (visible);
create policy live_read on collection_people for select to anon, authenticated using (exists (select 1 from collections c where c.id = collection_id) and exists (select 1 from people p where p.id = person_id));
create policy live_read on home_blocks for select to anon, authenticated using (visible);

-- Editors change draft wording directly; state, version and author stay out of reach.
grant update (display_name, local_name, local_name_lang, role_line, summary, biography, born, died, birthplace, nationality, professional_location, official_links, seo_title, seo_description, updated_at) on revisions to authenticated;
create policy draft_update on revisions for update to authenticated using (can_edit(id)) with check (can_edit(id));
grant insert on sources, assets to authenticated;
create policy editor_insert on sources for insert to authenticated with check (has_role('editor'));
create policy editor_insert on assets for insert to authenticated with check (has_role('editor'));

-- Requester emails: the assigned reviewer and administrators only.
drop policy staff_read on request_contacts;
create policy restricted_read on request_contacts for select to authenticated using (
  has_role('administrator') or (has_role('reviewer') and exists (select 1 from requests r where r.id = request_id and r.assignee_id = auth.uid())));
drop policy staff_read on audit_events;
create policy admin_read on audit_events for select to authenticated using (has_role('administrator'));
grant update (status, assignee_id, linked_revision_id, closed_at) on requests to authenticated;
create policy reviewer_update on requests for update to authenticated using (has_role('reviewer', 'administrator')) with check (has_role('reviewer', 'administrator'));
grant insert on request_notes to authenticated;
create policy staff_insert on request_notes for insert to authenticated with check (is_any_staff() and author_id = auth.uid());

-- ---------------------------------------------------------------- workflow
create function log_event(action text, target text, detail jsonb default '{}') returns void language sql security definer set search_path = public as
$$ insert into audit_events (action, target, detail) values (action, target, detail) $$;

create function create_person(p_slug text, p_name text) returns table (person_id uuid, revision_id uuid, version int)
language plpgsql security definer set search_path = public as $$
declare pid uuid; rid uuid;
begin
  if not has_role('editor') then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into people (slug) values (p_slug) returning id into pid;
  insert into revisions (person_id, display_name) values (pid, p_name) returning id into rid;
  perform log_event('create', pid::text);
  return query select pid, rid, 1;
end $$;

create function submit_revision(rev uuid) returns void language plpgsql security definer set search_path = public as $$
declare r revisions;
begin
  if not can_edit(rev) then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into r from revisions where id = rev for update;
  if btrim(r.summary) = '' or not exists (select 1 from revision_professions where revision_id = rev) or not exists (select 1 from citations where revision_id = rev) then
    raise exception 'summary, profession and source are required' using errcode = '23514';
  end if;
  update revisions set state = 'in_review' where id = rev;
  perform log_event('submit', rev::text);
end $$;

create function decide_revision(rev uuid, approve boolean, reason text default null) returns void language plpgsql security definer set search_path = public as $$
declare r revisions;
begin
  if not has_role('reviewer') then raise exception 'forbidden' using errcode = '42501'; end if;
  select * into r from revisions where id = rev for update;
  if r.state is distinct from 'in_review' then raise exception 'invalid transition' using errcode = '55000'; end if;
  if r.author_id = auth.uid() then raise exception 'authors cannot review their own revision' using errcode = '42501'; end if;
  if not approve and coalesce(btrim(reason), '') = '' then raise exception 'a reason is required' using errcode = '23514'; end if;
  update revisions set state = case when approve then 'approved'::revision_state else 'draft' end where id = rev;
  insert into review_decisions (revision_id, reviewer_id, decision, reason) values (rev, auth.uid(), case when approve then 'approved' else 'returned' end, reason);
  perform log_event(case when approve then 'approve' else 'return' end, rev::text);
end $$;

-- Internal: called by publish_revision and by the scheduler. Safe to repeat.
create function release_revision(rev uuid) returns void language plpgsql security definer set search_path = public as $$
declare r revisions;
begin
  select * into r from revisions where id = rev for update;
  if r.state = 'published' then return; end if;
  if r.state is null or r.state not in ('approved', 'scheduled') then raise exception 'invalid transition' using errcode = '55000'; end if;
  if exists (select 1 from asset_usages u join assets a on a.id = u.asset_id where u.revision_id = rev and a.expires_at <= now()) then
    raise exception 'an image permission has expired' using errcode = '23514';
  end if;
  update revisions set state = 'published', published_at = now() where id = rev;
  update people set live_revision_id = rev, archived_at = null where id = r.person_id;
  perform log_event('publish', rev::text);
end $$;

create function publish_revision(rev uuid, at timestamptz default null) returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_role('reviewer') then raise exception 'forbidden' using errcode = '42501'; end if;
  if at is null or at <= now() then perform release_revision(rev); return; end if;
  update revisions set state = 'scheduled', publish_at = at where id = rev and state = 'approved';
  if not found then raise exception 'invalid transition' using errcode = '55000'; end if;
  perform log_event('schedule', rev::text, jsonb_build_object('at', at));
end $$;

create function cancel_schedule(rev uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_role('reviewer') then raise exception 'forbidden' using errcode = '42501'; end if;
  update revisions set state = 'approved', publish_at = null where id = rev and state = 'scheduled';
  if not found then raise exception 'invalid transition' using errcode = '55000'; end if;
  perform log_event('cancel_schedule', rev::text);
end $$;

-- Run every minute with pg_cron: select publish_due();
create function publish_due() returns int language plpgsql security definer set search_path = public as $$
declare rev uuid; n int := 0;
begin
  for rev in select id from revisions where state = 'scheduled' and publish_at <= now() for update skip locked loop
    begin
      perform release_revision(rev); n := n + 1;
    exception when others then perform log_event('publish_failed', rev::text, jsonb_build_object('error', sqlerrm));
    end;
  end loop;
  return n;
end $$;

create function withdraw_person(pid uuid, reason text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not has_role('reviewer', 'administrator') then raise exception 'forbidden' using errcode = '42501'; end if;
  if coalesce(btrim(reason), '') = '' then raise exception 'a reason is required' using errcode = '23514'; end if;
  update people set archived_at = now() where id = pid;
  perform log_event('withdraw', pid::text, jsonb_build_object('reason', reason));
end $$;

-- Supabase grants new functions to anon and authenticated by default.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function is_partial_date(text), is_live(uuid) to anon, authenticated;
grant execute on function has_role(staff_role[]), can_edit(uuid), is_any_staff(), create_person(text, text), submit_revision(uuid),
  decide_revision(uuid, boolean, text), publish_revision(uuid, timestamptz), cancel_schedule(uuid), withdraw_person(uuid, text) to authenticated;
