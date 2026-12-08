'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';

import { requireTeamAdmin, requireTeamMember } from '@/features/auth/session';
import { SITE_URL } from '@/lib/site';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

import { INVITE_CONFIRM_PATH } from './constants';
import { type PasswordInput, passwordSchema } from './password';
import { type InviteInput, inviteSchema, type TeamMemberInput, teamMemberSchema } from './schema';

export type TeamActionResult = { ok: true } | { ok: false; error: string };

const TEAM_PATH = '/dashboard/team';
const NO_SECRET_KEY =
  'Falta configurar a SUPABASE_SECRET_KEY no servidor para convidar ou remover pessoas.';
const idSchema = z.uuid();

export async function inviteTeamMember(input: InviteInput): Promise<TeamActionResult> {
  await requireTeamAdmin();
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Confira os dados da pessoa.' };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: NO_SECRET_KEY };

  const { name, email, role, isAdmin } = parsed.data;
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${SITE_URL}${INVITE_CONFIRM_PATH}`,
    data: { name },
  });
  if (error || !data.user) {
    return {
      ok: false,
      error:
        error?.code === 'email_exists'
          ? 'Já existe uma conta com esse e-mail.'
          : 'Não foi possível enviar o convite. Confira o SMTP do Supabase e tente de novo.',
    };
  }

  // O registro na equipe passa pelo RLS de quem convida; se falhar, o convite é desfeito.
  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from('team_members')
    .insert({ id: data.user.id, name, email, role, is_admin: isAdmin });
  if (insertError) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { ok: false, error: 'Não foi possível cadastrar a pessoa na equipe.' };
  }
  revalidatePath(TEAM_PATH);
  return { ok: true };
}

export async function updateTeamMember(
  id: string,
  input: TeamMemberInput,
): Promise<TeamActionResult> {
  const me = await requireTeamAdmin();
  const parsed = teamMemberSchema.safeParse(input);
  if (!idSchema.safeParse(id).success || !parsed.success) {
    return { ok: false, error: 'Confira os dados da pessoa.' };
  }
  // Sem isso, a última pessoa administradora poderia se trancar fora da equipe.
  if (id === me.id && !parsed.data.isAdmin) {
    return { ok: false, error: 'Você não pode tirar de si mesmo o acesso de administrador.' };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from('team_members')
    .update({ name: parsed.data.name, role: parsed.data.role, is_admin: parsed.data.isAdmin })
    .eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível salvar as mudanças.' };
  revalidatePath(TEAM_PATH);
  return { ok: true };
}

export async function removeTeamMember(id: string): Promise<TeamActionResult> {
  const me = await requireTeamAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Pessoa não encontrada.' };
  if (id === me.id) return { ok: false, error: 'Você não pode remover a própria conta.' };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: NO_SECRET_KEY };
  // Apagar a conta do Auth apaga a linha da equipe junto (on delete cascade).
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { ok: false, error: 'Não foi possível remover a pessoa.' };
  revalidatePath(TEAM_PATH);
  return { ok: true };
}

export async function setOwnPassword(input: PasswordInput): Promise<TeamActionResult> {
  await requireTeamMember();
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Confira a senha e a confirmação.' };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      ok: false,
      error:
        error.code === 'weak_password'
          ? 'Essa senha é fraca demais. Misture letras, números e símbolos.'
          : 'Não foi possível salvar a senha. Tente de novo.',
    };
  }
  redirect('/dashboard');
}
