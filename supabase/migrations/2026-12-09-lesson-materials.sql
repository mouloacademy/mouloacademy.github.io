create table if not exists public.lesson_materials (
  lesson_id uuid primary key references public.lessons(id) on delete cascade,
  material jsonb not null check (jsonb_typeof(material) = 'object')
);

alter table public.lesson_materials enable row level security;
revoke all on public.lesson_materials from anon, authenticated;
grant select on public.lesson_materials to anon, authenticated;
grant all on public.lesson_materials to service_role;

drop policy if exists "lesson materials: access" on public.lesson_materials;
create policy "lesson materials: access" on public.lesson_materials for select
using (exists (
  select 1
  from public.lessons l
  where l.id = lesson_id
    and (public.owns_course(l.course_id)
      or public.is_enrolled(l.course_id)
      or (l.is_free_preview and public.course_is_visible(l.course_id)))
));
