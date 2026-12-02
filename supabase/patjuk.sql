-- 「보글보글 마음 팥죽」 순위 기록. 표는 직접 열 수 없고 함수로만 주고받아요.
create table if not exists public.patjuk_scores (
  id bigint generated always as identity primary key,
  grade int not null check (grade between 1 and 6),
  class int not null check (class between 1 and 30),
  num int not null check (num between 1 and 60),
  name text not null check (char_length(name) between 1 and 10),
  stars int not null check (stars between 0 and 35),
  detail jsonb not null default '[]'::jsonb,
  played_at timestamptz not null default now()
);
alter table public.patjuk_scores enable row level security;
revoke all on public.patjuk_scores from anon, authenticated;
create index if not exists patjuk_scores_who on public.patjuk_scores (grade, class, num, name);

-- 학생: 한 판 기록 저장. 하루에 한 학생 30판, 전체 5만 줄까지만 받아요.
create or replace function public.patjuk_save(p_grade int, p_class int, p_num int, p_name text, p_stars int, p_detail jsonb default '[]'::jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare nm text := btrim(coalesce(p_name, '')); best int;
begin
  if p_grade is null or p_class is null or p_num is null or p_stars is null
     or p_grade not between 1 and 6 or p_class not between 1 and 30 or p_num not between 1 and 60
     or char_length(nm) not between 1 and 10 or p_stars not between 0 and 35
     or jsonb_typeof(coalesce(p_detail, '[]'::jsonb)) <> 'array' or pg_column_size(p_detail) > 2000 then
    return jsonb_build_object('ok', false, 'error', 'BAD_INPUT');
  end if;
  if (select count(*) from public.patjuk_scores where grade = p_grade and class = p_class and num = p_num and name = nm and played_at > now() - interval '1 day') >= 30
     or (select count(*) from public.patjuk_scores) >= 50000 then
    return jsonb_build_object('ok', false, 'error', 'FULL');
  end if;
  insert into public.patjuk_scores (grade, class, num, name, stars, detail) values (p_grade, p_class, p_num, nm, p_stars, coalesce(p_detail, '[]'::jsonb));
  select max(stars) into best from public.patjuk_scores where grade = p_grade and class = p_class and num = p_num and name = nm;
  return jsonb_build_object('ok', true, 'best', best);
end $$;

-- 교사: 순위 보기(list), 모두 지우기(clear). 교사 비밀번호는 발명 탐구 실험실과 같아요.
create or replace function public.patjuk_teacher(p_pin text, p_action text)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $$
declare ok boolean;
begin
  begin
    ok := public._lab_teacher(p_pin);
  exception when others then
    return jsonb_build_object('ok', false, 'error', sqlerrm);
  end;
  if not ok then return jsonb_build_object('ok', false, 'error', 'WRONG_PIN'); end if;
  if p_action = 'list' then
    return jsonb_build_object('ok', true, 'rows', coalesce((
      select jsonb_agg(to_jsonb(t) order by t.best desc, t.last_at) from (
        select grade, class, num, name, max(stars) as best, count(*) as plays,
               (extract(epoch from max(played_at)) * 1000)::bigint as last_at
        from public.patjuk_scores group by grade, class, num, name
      ) t), '[]'::jsonb));
  elsif p_action = 'clear' then
    delete from public.patjuk_scores where true;
    return jsonb_build_object('ok', true);
  end if;
  return jsonb_build_object('ok', false, 'error', 'BAD_ACTION');
end $$;

revoke all on function public.patjuk_save(int, int, int, text, int, jsonb) from public;
revoke all on function public.patjuk_teacher(text, text) from public;
grant execute on function public.patjuk_save(int, int, int, text, int, jsonb) to anon;
grant execute on function public.patjuk_teacher(text, text) to anon;
