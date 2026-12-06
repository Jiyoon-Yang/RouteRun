-- tracks → places 이름 변경 1단계. 사우나 등 위치 하나짜리 콘텐츠를 같은 테이블에 kind로 담기 위한 준비다.
-- 운영 DB가 하나이고 사용자 앱·어드민이 따로 배포되므로, 옛 이름을 view로 남겨 places 코드가 배포되기 전에도
-- 두 앱이 계속 동작하게 한다. 그래서 이 파일은 places 코드가 운영(main)에 배포되기 **전에** 반영한다.
-- 두 앱이 places 코드로 운영 배포된 뒤 `drop view public.tracks;`를 별도 마이그레이션으로 한다.
--
-- 테이블에 붙은 RLS 정책·권한·FK·인덱스·트리거 연결은 내부 id로 묶여 있어 이름을 바꿔도 따라온다.
-- 함수 본문은 글자라 따라오지 않으므로 sync_track_likes_count는 다시 만들고, 다른 함수가 있으면 멈춘다.

begin;

do $$
begin
  if current_setting('server_version_num')::int < 150000 then
    raise exception 'security_invoker view에는 Postgres 15 이상이 필요하다';
  end if;
end $$;

-- 대시보드에서 만든 함수까지 포함해, 본문에 tracks를 글자로 쓰는 함수가 더 있으면 이름 변경 후 조용히 깨진다
do $$
declare
  others text;
begin
  select string_agg(p.oid::regprocedure::text, ', ') into others
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname not in ('pg_catalog', 'information_schema')
    and p.prosrc ~* '\mtracks\M'
    and p.oid <> 'public.sync_track_likes_count()'::regprocedure;
  if others is not null then
    raise exception '본문에 tracks를 쓰는 함수가 더 있다. 먼저 places로 고친다: %', others;
  end if;
end $$;

alter table public.tracks rename to places;

-- 권한은 이름을 따라오지만, content-rules.test가 마이그레이션에서 places의 수정 허용 컬럼을 읽으므로 다시 적는다
revoke update on public.places from anon, authenticated;
grant update (title, description, image_urls, updated_at) on public.places to authenticated;

-- 옛 이름 호환용. security_invoker가 없으면 view 소유자(postgres) 권한으로 읽어 RLS를 건너뛴다
create view public.tracks with (security_invoker = on) as
  select * from public.places;

revoke all on public.tracks from anon, authenticated;
grant select, insert, delete on public.tracks to anon, authenticated;
grant update (title, description, image_urls, updated_at) on public.tracks to authenticated;

create or replace function public.sync_track_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update places set likes_count = likes_count + 1 where id = new.track_id;
  elsif tg_op = 'DELETE' then
    update places set likes_count = greatest(likes_count - 1, 0) where id = old.track_id;
  end if;
  return null;
end;
$$;

-- API(PostgREST)가 바뀐 테이블·view 관계를 바로 읽게 한다. 커밋될 때 전달된다
notify pgrst, 'reload schema';

commit;
