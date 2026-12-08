-- Equipe do painel: cada conta do Supabase Auth com nome, cargo na Main e se administra a equipe.
create table public.team_members (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 254),
  role text not null check (char_length(role) between 1 and 60),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- Quem é administrador, sem passar de novo pelo RLS da própria tabela (evita recursão).
create function public.is_team_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.team_members where id = (select auth.uid()) and is_admin
  );
$$;

revoke all on function public.is_team_admin from public;
grant execute on function public.is_team_admin to authenticated;

alter table public.team_members enable row level security;

grant select, insert, update, delete on public.team_members to authenticated;

create policy "Team reads the team"
on public.team_members for select to authenticated
using (true);

create policy "Admins add members"
on public.team_members for insert to authenticated
with check ((select public.is_team_admin()));

create policy "Admins update members"
on public.team_members for update to authenticated
using ((select public.is_team_admin())) with check ((select public.is_team_admin()));

create policy "Admins remove members"
on public.team_members for delete to authenticated
using ((select public.is_team_admin()));

-- As contas que já existem (criadas à mão antes desta aba) entram como administradoras, para
-- ninguém ficar sem acesso à equipe; nome e cargo provisórios, para ajustar no painel.
insert into public.team_members (id, name, email, role, is_admin)
select id, split_part(email, '@', 1), email, '[cargo]', true
from auth.users
where email is not null;
