-- MAREA ALTA: usuarios, amigos, salas y clasificación. No toca ninguna otra tabla.
create table if not exists public.ma_players(
  id bigint generated always as identity primary key,
  name text not null, name_l text generated always as (lower(name)) stored unique,
  token_hash text not null unique, look jsonb not null default '{}',
  xp int not null default 0, wins int not null default 0, elims int not null default 0, games int not null default 0,
  room text, seen timestamptz not null default now(), reported timestamptz, created timestamptz not null default now());
create table if not exists public.ma_friends(
  a bigint not null references public.ma_players on delete cascade,
  b bigint not null references public.ma_players on delete cascade,
  ok boolean not null default false, primary key(a,b), check(a<>b));
create index if not exists ma_friends_b on public.ma_friends(b);
create table if not exists public.ma_rooms(
  code text primary key, host bigint not null references public.ma_players on delete cascade,
  mode text not null, n int not null default 1, open boolean not null default true, seen timestamptz not null default now());
create index if not exists ma_rooms_host on public.ma_rooms(host);
alter table public.ma_players enable row level security;
alter table public.ma_friends enable row level security;
alter table public.ma_rooms enable row level security;
revoke all on public.ma_players, public.ma_friends, public.ma_rooms from anon, authenticated;

create or replace function public.ma_me(p_token text) returns bigint language sql stable security definer set search_path='' as $$
  select id from public.ma_players where token_hash=encode(sha256(convert_to(coalesce(p_token,''),'utf8')),'hex') $$;
revoke all on function public.ma_me(text) from public, anon, authenticated;

create or replace function public.ma_register(p_name text) returns jsonb language plpgsql security definer set search_path='' as $$
declare t text;
begin
  if p_name is null or p_name !~ '^[A-Za-z0-9_]{3,16}$' then return jsonb_build_object('error','Usa de 3 a 16 letras, números o guion bajo, sin espacios'); end if;
  if lower(p_name) ~ '(admin|soporte|moderador|ga_?corp)' then return jsonb_build_object('error','Ese nombre está reservado'); end if;
  if (select count(*) from public.ma_players where created>now()-interval '1 minute')>=30 then return jsonb_build_object('error','Hay mucha gente registrándose; prueba en un minuto'); end if;
  t := encode(extensions.gen_random_bytes(12),'hex');
  begin insert into public.ma_players(name,token_hash) values(p_name,encode(sha256(convert_to(t,'utf8')),'hex'));
  exception when unique_violation then return jsonb_build_object('error','Ese nombre ya está cogido'); end;
  return jsonb_build_object('name',p_name,'token',t);
end $$;

create or replace function public.ma_login(p_token text) returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce((select jsonb_build_object('name',name,'xp',xp,'wins',wins,'elims',elims,'games',games) from public.ma_players where id=public.ma_me(p_token)),jsonb_build_object('error','Código no válido')) $$;

create or replace function public.ma_ping(p_token text, p_room text default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare m bigint := public.ma_me(p_token);
begin
  if m is null then return jsonb_build_object('error','Código no válido'); end if;
  update public.ma_players set seen=now(), room=case when p_room ~ '^[A-Z0-9]{5}$' then p_room end where id=m;
  return jsonb_build_object(
   'friends',coalesce((select jsonb_agg(jsonb_build_object('name',p.name,'on',p.seen>now()-interval '45 seconds','room',case when p.seen>now()-interval '45 seconds' then p.room end) order by p.seen desc)
      from public.ma_friends f join public.ma_players p on p.id=case when f.a=m then f.b else f.a end where f.ok and m in (f.a,f.b)),'[]'),
   'requests',coalesce((select jsonb_agg(p.name) from public.ma_friends f join public.ma_players p on p.id=f.a where f.b=m and not f.ok),'[]'));
end $$;

create or replace function public.ma_friend(p_token text, p_name text, p_action text) returns jsonb language plpgsql security definer set search_path='' as $$
declare m bigint := public.ma_me(p_token); o bigint;
begin
  if m is null then return jsonb_build_object('error','Código no válido'); end if;
  select id into o from public.ma_players where name_l=lower(p_name);
  if o is null or o=m then return jsonb_build_object('error','No existe ese jugador'); end if;
  if p_action='remove' then delete from public.ma_friends where (a=m and b=o) or (a=o and b=m); return jsonb_build_object('ok',true,'msg','Quitado'); end if;
  if exists(select 1 from public.ma_friends where a=o and b=m) then update public.ma_friends set ok=true where a=o and b=m; return jsonb_build_object('ok',true,'msg','Ya sois amigos'); end if;
  if (select count(*) from public.ma_friends where a=m)>=100 then return jsonb_build_object('error','Tienes demasiadas solicitudes'); end if;
  insert into public.ma_friends(a,b) values(m,o) on conflict do nothing;
  return jsonb_build_object('ok',true,'msg','Solicitud enviada');
end $$;

create or replace function public.ma_room(p_token text, p_code text, p_mode text, p_n int, p_open boolean) returns jsonb language plpgsql security definer set search_path='' as $$
declare m bigint := public.ma_me(p_token);
begin
  if m is null then return jsonb_build_object('error','Código no válido'); end if;
  if p_code !~ '^[A-Z0-9]{5}$' or p_mode not in ('solo','duo','sin','equipos') then return jsonb_build_object('error','Sala no válida'); end if;
  delete from public.ma_rooms where seen<now()-interval '60 seconds' or (host=m and code<>p_code);
  if coalesce(p_n,0)<=0 then delete from public.ma_rooms where code=p_code and host=m; return jsonb_build_object('ok',true); end if;
  insert into public.ma_rooms(code,host,mode,n,open) values(p_code,m,p_mode,least(p_n,6),coalesce(p_open,false))
   on conflict(code) do update set host=m,mode=excluded.mode,n=excluded.n,open=excluded.open,seen=now()
   where public.ma_rooms.host=m or public.ma_rooms.seen<now()-interval '12 seconds';
  return jsonb_build_object('ok',true);
end $$;

create or replace function public.ma_rooms_list() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(x),'[]') from (select r.code,r.mode,r.n,p.name as host from public.ma_rooms r join public.ma_players p on p.id=r.host where r.open and r.n<6 and r.seen>now()-interval '25 seconds' order by r.n desc limit 20) x $$;

create or replace function public.ma_report(p_token text, p_win boolean, p_elims int, p_xp int) returns jsonb language plpgsql security definer set search_path='' as $$
begin
  update public.ma_players set games=games+1, wins=wins+(coalesce(p_win,false))::int, elims=elims+least(greatest(coalesce(p_elims,0),0),40), xp=xp+least(greatest(coalesce(p_xp,0),0),3500), reported=now()
   where id=public.ma_me(p_token) and (reported is null or reported<now()-interval '40 seconds');
  return jsonb_build_object('ok',found);
end $$;

create or replace function public.ma_top() returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(x),'[]') from (select name,wins,elims,xp from public.ma_players where games>0 order by wins desc,elims desc,xp desc limit 50) x $$;

create or replace function public.ma_delete(p_token text) returns jsonb language plpgsql security definer set search_path='' as $$
begin delete from public.ma_players where id=public.ma_me(p_token); return jsonb_build_object('ok',found); end $$;

do $$ declare f regprocedure; begin
 for f in select p.oid::regprocedure from pg_proc p where p.pronamespace='public'::regnamespace and p.proname in ('ma_register','ma_login','ma_ping','ma_friend','ma_room','ma_rooms_list','ma_report','ma_top','ma_delete') loop
  execute format('revoke all on function %s from public',f); execute format('grant execute on function %s to anon, authenticated',f); end loop; end $$;
