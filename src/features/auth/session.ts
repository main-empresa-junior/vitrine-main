import { redirect } from 'next/navigation';
import { connection } from 'next/server';

import { createClient } from '@/lib/supabase/server';

import { isSessionTooOld } from './session-limits';

import 'server-only';

export type TeamMember = {
  id: string;
  email: string;
  name: string;
  role: string;
  isAdmin: boolean;
};

// Segunda camada de proteção (depois do proxy): toda página e ação do painel confere a sessão.
export async function requireTeamMember(): Promise<TeamMember> {
  // A sessão depende da requisição e da hora atual (o getClaims do Supabase também lê Date.now):
  // nada disto pode entrar na pré-renderização.
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect('/dashboard/login');
  // O proxy encerra a sessão vencida na próxima requisição ao painel, que é este redirecionamento.
  if (isSessionTooOld(claims, Date.now())) redirect('/dashboard/login?reason=expired');

  // A tabela da equipe é a lista de quem pode entrar: conta removida dela perde o acesso já, mesmo
  // com o token ainda válido.
  const { data: member } = await supabase
    .from('team_members')
    .select('name, email, role, is_admin')
    .eq('id', claims.sub)
    .maybeSingle();
  if (!member) redirect('/dashboard/login?reason=removed');
  return {
    id: claims.sub,
    email: member.email,
    name: member.name,
    role: member.role,
    isAdmin: member.is_admin,
  };
}

// A aba Equipe e as ações dela são só para administradores.
export async function requireTeamAdmin(): Promise<TeamMember> {
  const member = await requireTeamMember();
  if (!member.isAdmin) redirect('/dashboard');
  return member;
}
