import { redirect } from 'next/navigation';
import { connection } from 'next/server';

import { createClient } from '@/lib/supabase/server';

import { isSessionTooOld } from './session-limits';

import 'server-only';

export type TeamMember = {
  id: string;
  email: string;
};

// Segunda camada de proteção (depois do proxy): toda página e ação do painel confere a sessão.
export async function requireTeamMember(): Promise<TeamMember> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) redirect('/dashboard/login');
  // A hora atual muda a cada requisição: a verificação nunca entra na pré-renderização.
  await connection();
  // O proxy encerra a sessão vencida na próxima requisição ao painel, que é este redirecionamento.
  if (isSessionTooOld(claims, Date.now())) redirect('/dashboard/login?reason=expired');
  return { id: claims.sub, email: typeof claims.email === 'string' ? claims.email : '' };
}
