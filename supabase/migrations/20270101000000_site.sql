-- Atlas Uganda Explorers: packages, photos, bookings, visitor analytics and dashboard access.
-- The website only ever uses the public (publishable) key, so these policies are the security boundary.

-- ---------- dashboard access ----------
-- Anyone can make an account, but only confirmed addresses on this list can open the dashboard data.
create table public.admins (
  email text primary key check (email = lower(email) and email like '%_@_%'),
  added_at timestamptz not null default now()
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join public.admins a on a.email = lower(u.email)
    where u.id = (select auth.uid()) and u.email_confirmed_at is not null
  );
$$;

-- ---------- photos and packages ----------
-- A photo is stored in several widths as {path}-{width}.{ext}, plus a 1200x630 share image.
create table public.photos (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  path text not null,
  ext text not null check (ext in ('webp', 'jpg')),
  widths int[] not null check (cardinality(widths) between 1 and 5),
  width int not null check (width > 0),
  height int not null check (height > 0),
  alt text not null default '',
  focus text not null default '50% 50%' check (focus ~ '^\d{1,3}% \d{1,3}%$'),
  share_path text not null,
  created_at timestamptz not null default now()
);

create table public.packages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) <= 80),
  name text not null check (length(name) between 3 and 120),
  card_title text not null check (length(card_title) between 3 and 80),
  category text not null check (category in ('culture', 'nature', 'family', 'group')),
  price numeric(10, 2) not null check (price >= 0),
  unit text not null check (unit in ('person', 'family', 'group', 'booking')),
  group_size int check (group_size > 0),
  min_guests int check (min_guests > 0),
  -- required: the trip needs this many. pay_minimum: fewer can come but pay for this many. recommended: advice only.
  min_rule text not null default 'required' check (min_rule in ('required', 'pay_minimum', 'recommended')),
  label text not null default 'Included',
  intro text not null default '',
  about text not null default '',
  items text[] not null default '{}',
  note text not null default '',
  extra jsonb,
  who text[] not null default '{}' check (who <@ array['solo', 'friends', 'family', 'company']),
  transport boolean not null default false,
  photos text[] not null default '{}' check (cardinality(photos) <= 4),
  tile_words text not null default '',
  tile_tone text not null default 'orange' check (tile_tone in ('sky', 'orange', 'brown')),
  published boolean not null default false,
  position int not null default 1000,
  home_position int not null default 1000,
  updated_at timestamptz not null default now(),
  check (unit <> 'group' or group_size is not null)
);

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;
create trigger packages_touch before update on public.packages for each row execute function public.touch_updated_at();

-- ---------- bookings ----------
create table public.bookings (
  id bigint generated always as identity primary key,
  reference text not null unique,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('trip', 'enquiry')),
  package_slug text references public.packages (slug) on update cascade on delete set null,
  interest text not null,
  customer_name text not null,
  contact text not null,
  trip_date date,
  people int,
  estimate numeric(10, 2),
  message text not null default '',
  channel text not null default 'whatsapp' check (channel in ('whatsapp', 'email')),
  country text,
  source text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  notes text not null default ''
);
create index bookings_created on public.bookings (created_at desc);

-- ---------- visitor analytics ----------
create schema if not exists private;
-- Visitors are counted without cookies. The address and browser are hashed with a salt that changes daily and is
-- deleted the next day, so nobody can be recognised from one day to the next and no address is stored.
create table private.salts (day date primary key, salt text not null);

create table private.events (
  id uuid primary key,
  at timestamptz not null default now(),
  kind text not null check (kind in ('view', 'whatsapp', 'call', 'email', 'booking')),
  path text not null,
  visitor text not null,
  source text not null default 'Direct',
  campaign text,
  country text,
  device text not null,
  browser text not null,
  os text not null,
  seconds int
);
create index events_at on private.events (at desc);
create index events_visitor on private.events (visitor, at);

create function private.header(p_name text) returns text
language sql stable set search_path = '' as $$
  select nullif(current_setting('request.headers', true), '')::json ->> p_name;
$$;

create function private.visitor_id() returns text
language plpgsql security definer set search_path = '' as $$
declare
  v_today date := (now() at time zone 'Africa/Kampala')::date;
  v_salt text;
  v_address text := coalesce(private.header('cf-connecting-ip'), split_part(private.header('x-forwarded-for'), ',', 1), '');
begin
  select salt into v_salt from private.salts where day = v_today;
  if v_salt is null then
    insert into private.salts values (v_today, gen_random_uuid()::text || gen_random_uuid()::text) on conflict do nothing;
    delete from private.salts where day < v_today;
    select salt into v_salt from private.salts where day = v_today;
  end if;
  return left(encode(sha256(convert_to(v_salt || v_address || coalesce(private.header('user-agent'), ''), 'utf8')), 'hex'), 24);
end $$;

create function private.visitor_country() returns text
language sql stable set search_path = '' as $$
  select case when upper(private.header('cf-ipcountry')) ~ '^[A-Z]{2}$' and upper(private.header('cf-ipcountry')) <> 'XX'
    then upper(private.header('cf-ipcountry')) end;
$$;

-- Called by every page. Returns nothing, and quietly ignores bots, bad input and floods.
create function public.track(p_id uuid, p_kind text, p_path text, p_referrer text default null, p_campaign text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  ua text := coalesce(private.header('user-agent'), '');
  v_visitor text;
  v_host text := lower(regexp_replace(coalesce(substring(p_referrer from '^https?://([^/:?#]+)'), ''), '^(www|m|l|lm)\.', ''));
  v_source text;
begin
  if p_kind is null or p_kind not in ('view', 'whatsapp', 'call', 'email') or p_path is null or p_path !~ '^/[A-Za-z0-9/_.-]*$'
    or length(p_path) > 200 or ua = ''
    or ua ~* 'bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|facebookexternalhit|curl|wget|python|http-client|axios|node' then
    return;
  end if;
  v_visitor := private.visitor_id();
  if (select count(*) from private.events where visitor = v_visitor and at > now() - interval '10 minutes') >= 120 then return; end if;

  v_source := case
    when v_host = '' then 'Direct'
    when v_host ~ '(^|\.)google\.' then 'Google'
    when v_host ~ '(^|\.)bing\.com$' then 'Bing'
    when v_host ~ '(^|\.)(facebook\.com|fb\.com)$' then 'Facebook'
    when v_host ~ '(^|\.)instagram\.com$' then 'Instagram'
    when v_host ~ '(^|\.)(t\.co|x\.com|twitter\.com)$' then 'X'
    when v_host ~ '(^|\.)tiktok\.com$' then 'TikTok'
    when v_host ~ '(^|\.)(youtube\.com|youtu\.be)$' then 'YouTube'
    when v_host ~ '(^|\.)(whatsapp\.com|wa\.me)$' then 'WhatsApp'
    when v_host ~ '(^|\.)tripadvisor\.' then 'Tripadvisor'
    when v_host ~ '(^|\.)(chatgpt\.com|openai\.com)$' then 'ChatGPT'
    when v_host ~ '(^|\.)claude\.ai$' then 'Claude'
    when v_host ~ '(^|\.)perplexity\.ai$' then 'Perplexity'
    else left(v_host, 100) end;
  -- Later pages of a visit belong to the source that brought the visitor.
  if v_source = 'Direct' then
    select source, coalesce(p_campaign, campaign) into v_source, p_campaign from private.events where visitor = v_visitor order by at limit 1;
    v_source := coalesce(v_source, 'Direct');
  end if;

  insert into private.events (id, kind, path, visitor, source, campaign, country, device, browser, os)
  values (p_id, p_kind, p_path, v_visitor, v_source, nullif(left(p_campaign, 80), ''), private.visitor_country(),
    case when ua ~* 'ipad|tablet' or (ua ~* 'android' and ua !~* 'mobile') then 'Tablet' when ua ~* 'mobi|iphone|android' then 'Phone' else 'Computer' end,
    case when ua ~ 'Edg' then 'Edge' when ua ~ 'OPR|Opera' then 'Opera' when ua ~ 'SamsungBrowser' then 'Samsung Internet'
      when ua ~ 'FBAN|FBAV|Instagram' then 'Facebook or Instagram app' when ua ~ 'Firefox|FxiOS' then 'Firefox'
      when ua ~ 'Chrome|CriOS' then 'Chrome' when ua ~ 'Safari' then 'Safari' else 'Other' end,
    case when ua ~ 'iPhone|iPad|iPod' then 'iOS' when ua ~ 'Android' then 'Android' when ua ~ 'Windows' then 'Windows'
      when ua ~ 'Mac OS' then 'macOS' when ua ~ 'CrOS' then 'ChromeOS' when ua ~ 'Linux' then 'Linux' else 'Other' end)
  on conflict do nothing;
end $$;

-- How long a page was open, sent when the visitor leaves it.
create function public.track_time(p_id uuid, p_seconds int) returns void
language sql security definer set search_path = '' as $$
  update private.events set seconds = greatest(coalesce(seconds, 0), least(greatest(p_seconds, 0), 1800))
  where id = p_id and kind = 'view' and at > now() - interval '6 hours';
$$;

-- ---------- booking requests from the website ----------
create function public.request_booking(
  p_reference text, p_kind text, p_slug text, p_interest text, p_name text, p_contact text,
  p_date date, p_people int, p_message text, p_channel text, p_path text
) returns void language plpgsql security definer set search_path = '' as $$
declare
  v_pkg public.packages;
  v_visitor text := private.visitor_id();
  v_seen private.events;
  v_total numeric;
begin
  if p_reference is null or p_reference !~ '^AUE-[A-Z2-9]{6}$' or p_kind is null or p_kind not in ('trip', 'enquiry') or p_channel is null or p_channel not in ('whatsapp', 'email')
    or length(trim(coalesce(p_name, ''))) not between 1 and 120 or length(trim(coalesce(p_contact, ''))) not between 5 and 160
    or length(coalesce(p_message, '')) > 3000 or p_people not between 1 and 500 then
    raise exception 'invalid booking' using errcode = '22023';
  end if;
  if exists (select 1 from public.bookings where reference = p_reference) then return; end if;
  if (select count(*) from private.events where visitor = v_visitor and kind = 'booking' and at > now() - interval '1 hour') >= 10 then
    raise exception 'too many requests' using errcode = '54000';
  end if;
  select * into v_pkg from public.packages where slug = p_slug and published;
  if p_kind = 'trip' and v_pkg.slug is null then raise exception 'unknown trip' using errcode = '22023'; end if;

  -- The estimate is worked out here, never taken from the browser.
  if p_kind = 'trip' then
    v_total := case
      when v_pkg.unit <> 'person' then v_pkg.price
      when p_people is null then null
      when v_pkg.min_guests > p_people and v_pkg.min_rule = 'pay_minimum' then v_pkg.price * v_pkg.min_guests
      else v_pkg.price * p_people end;
  end if;

  select * into v_seen from private.events where visitor = v_visitor order by at limit 1;
  insert into public.bookings (reference, kind, package_slug, interest, customer_name, contact, trip_date, people, estimate, message, channel, country, source)
  values (p_reference, p_kind, v_pkg.slug, coalesce(v_pkg.name, left(nullif(trim(p_interest), ''), 160), 'Not sure yet'), trim(p_name), trim(p_contact),
    p_date, p_people, v_total, trim(coalesce(p_message, '')), p_channel, private.visitor_country(), v_seen.source);
  insert into private.events (id, kind, path, visitor, source, country, device, browser, os)
  values (gen_random_uuid(), 'booking', case when p_path ~ '^/[A-Za-z0-9/_.-]*$' then left(p_path, 200) else '/' end, v_visitor, coalesce(v_seen.source, 'Direct'),
    private.visitor_country(), coalesce(v_seen.device, 'Other'), coalesce(v_seen.browser, 'Other'), coalesce(v_seen.os, 'Other'));
end $$;

-- ---------- numbers for the dashboard ----------
create function private.totals(p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable set search_path = '' as $$
  with e as (select * from private.events where at >= p_from and at < p_to),
  marked as (
    select visitor, at, kind, seconds,
      case when lag(at) over w is null or at - lag(at) over w > interval '30 minutes' then 1 else 0 end as starts
    from e where kind = 'view' window w as (partition by visitor order by at)
  ),
  visits as (
    select visitor, n, count(*) as views, sum(coalesce(seconds, 0)) as seconds
    from (select *, sum(starts) over (partition by visitor order by at) as n from marked) m group by visitor, n
  )
  select jsonb_build_object(
    'visitors', (select count(distinct visitor) from e where kind = 'view'),
    'visits', (select count(*) from visits),
    'views', (select count(*) from e where kind = 'view'),
    'bounce', (select round(100.0 * count(*) filter (where views = 1) / nullif(count(*), 0)) from visits),
    'seconds', (select round(avg(seconds)) from visits),
    'whatsapp', (select count(*) from e where kind = 'whatsapp'),
    'call', (select count(*) from e where kind = 'call'),
    'email', (select count(*) from e where kind = 'email'),
    'bookings', (select count(*) from e where kind = 'booking'),
    'bookers', (select count(distinct visitor) from e where kind = 'booking'));
$$;

-- p_by is a column picked from a fixed list below, never text from the browser.
create function private.top(p_by text, p_from timestamptz, p_to timestamptz) returns jsonb
language plpgsql stable set search_path = '' as $$
declare r jsonb;
begin
  execute format($q$
    select coalesce(jsonb_agg(t), '[]') from (
      select coalesce(%1$I, 'Unknown') as name, count(distinct visitor) as visitors, count(*) as views
      from private.events where kind = 'view' and at >= $1 and at < $2 %2$s
      group by 1 order by 2 desc, 3 desc, 1 limit 12) t $q$, p_by, case when p_by = 'campaign' then 'and campaign is not null' else '' end)
  into r using p_from, p_to;
  return r;
end $$;

create function public.site_stats(p_days int) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  tz constant text := 'Africa/Kampala';
  v_days int := least(greatest(coalesce(p_days, 30), 1), 366);
  v_today date := (now() at time zone tz)::date;
  v_from timestamptz := (v_today - (v_days - 1))::timestamp at time zone tz;
  v_to timestamptz := (v_today + 1)::timestamp at time zone tz;
  -- The earlier period stops at the same time of day, so a part day is compared with a part day.
  v_before timestamptz := v_from - make_interval(days => v_days);
  v_before_to timestamptz := now() - make_interval(days => v_days);
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  return jsonb_build_object(
    'now', (select count(distinct visitor) from private.events where at > now() - interval '5 minutes'),
    'since', (select min(at) from private.events),
    'current', private.totals(v_from, v_to),
    'previous', private.totals(v_before, v_before_to),
    'series', (select jsonb_agg(s order by s.t) from (
      select b.t, count(distinct e.visitor) filter (where e.kind = 'view') as visitors,
        count(e.id) filter (where e.kind = 'view') as views, count(e.id) filter (where e.kind = 'booking') as bookings
      from generate_series(v_from at time zone tz, case when v_days = 1 then date_trunc('hour', now() at time zone tz) else v_today::timestamp end,
        case when v_days = 1 then interval '1 hour' else interval '1 day' end) as b(t)
      left join private.events e on e.at >= b.t at time zone tz and e.at < (b.t + case when v_days = 1 then interval '1 hour' else interval '1 day' end) at time zone tz
      group by b.t) s),
    'pages', private.top('path', v_from, v_to),
    'sources', private.top('source', v_from, v_to),
    'campaigns', private.top('campaign', v_from, v_to),
    'countries', private.top('country', v_from, v_to),
    'devices', private.top('device', v_from, v_to),
    'browsers', private.top('browser', v_from, v_to),
    'systems', private.top('os', v_from, v_to),
    'trips', (select coalesce(jsonb_agg(t), '[]') from (
      select p.slug, p.card_title as name, count(distinct e.visitor) as visitors,
        (select count(*) from public.bookings b where b.package_slug = p.slug and b.created_at >= v_from and b.created_at < v_to) as bookings
      from public.packages p left join private.events e on e.path = '/packages/' || p.slug and e.kind = 'view' and e.at >= v_from and e.at < v_to
      where p.published group by p.slug, p.card_title order by 3 desc, 4 desc, 2) t));
end $$;

-- ---------- who can do what ----------
alter table public.admins enable row level security;
alter table public.photos enable row level security;
alter table public.packages enable row level security;
alter table public.bookings enable row level security;
alter table private.events enable row level security;
alter table private.salts enable row level security;

create policy "admins read" on public.admins for select to authenticated using ((select public.is_admin()));
create policy "admins add" on public.admins for insert to authenticated with check ((select public.is_admin()));
-- Nobody can remove themselves, so the list can never end up empty.
create policy "admins remove others" on public.admins for delete to authenticated
  using ((select public.is_admin()) and email <> lower((select auth.jwt()) ->> 'email'));

create policy "everyone sees photos" on public.photos for select to anon, authenticated using (true);
create policy "admins add photos" on public.photos for insert to authenticated with check ((select public.is_admin()));
create policy "admins change photos" on public.photos for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete photos" on public.photos for delete to authenticated using ((select public.is_admin()));

create policy "everyone sees published packages" on public.packages for select to anon, authenticated using (published);
create policy "admins see all packages" on public.packages for select to authenticated using ((select public.is_admin()));
create policy "admins add packages" on public.packages for insert to authenticated with check ((select public.is_admin()));
create policy "admins change packages" on public.packages for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete packages" on public.packages for delete to authenticated using ((select public.is_admin()));

create policy "admins read bookings" on public.bookings for select to authenticated using ((select public.is_admin()));
create policy "admins change bookings" on public.bookings for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete bookings" on public.bookings for delete to authenticated using ((select public.is_admin()));

revoke all on all tables in schema public from anon, authenticated;
grant select on public.photos, public.packages to anon, authenticated;
grant insert, update, delete on public.photos, public.packages to authenticated;
grant select, delete on public.bookings to authenticated;
grant update (status, notes) on public.bookings to authenticated;
grant select, insert, delete on public.admins to authenticated;

revoke all on all functions in schema public, private from public, anon, authenticated;
revoke all on schema private from public, anon, authenticated;
grant execute on function public.track(uuid, text, text, text, text), public.track_time(uuid, int),
  public.request_booking(text, text, text, text, text, text, date, int, text, text, text) to anon, authenticated;
grant execute on function public.is_admin(), public.site_stats(int) to authenticated;
-- Lets the check run for visitors too, where it is always false.
grant execute on function public.is_admin() to anon;

-- ---------- photo files ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/webp', 'image/jpeg']);
create policy "admins upload photo files" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (select public.is_admin()));
create policy "admins see photo files" on storage.objects for select to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
create policy "admins delete photo files" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (select public.is_admin()));
