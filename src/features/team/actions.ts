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

// Convite criado; quando o Supabase não consegue mandar o e-mail, volta o link para enviar à mão.
export type InviteResult = { ok: true; manualLink: string | null } | { ok: false; error: string };

const TEAM_PATH = '/dashboard/team';
const NO_SECRET_KEY =
  'Falta configurar a SUPABASE_SECRET_KEY no servidor para convidar ou remover pessoas';
const idSchema = z.uuid();

export async function inviteTeamMember(input: InviteInput): Promise<InviteResult> {
  await requireTeamAdmin();
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Confira os dados da pessoa' };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: NO_SECRET_KEY };

  const { name, email, role, isAdmin } = parsed.data;
  const options = { redirectTo: `${SITE_URL}${INVITE_CONFIRM_PATH}`, data: { name } };
  const invited = await admin.auth.admin.inviteUserByEmail(email, options);
  let userId = invited.data.user?.id ?? null;
  let manualLink: string | null = null;

  if (invited.error?.code === 'email_exists') {
    return { ok: false, error: 'Já existe uma conta com esse e-mail' };
  }
  if (!userId) {
    // Sem SMTP próprio o Supabase só manda poucos e-mails, e só para a equipe do projeto: o mesmo
    // convite sai como link, para quem convida enviar por conta própria.
    console.error('O Supabase não enviou o e-mail de convite; gerando o link.', invited.error);
    const generated = await admin.auth.admin.generateLink({ type: 'invite', email, options });
    if (generated.error || !generated.data.user) {
      console.error('Não foi possível gerar o link de convite.', generated.error);
      return {
        ok: false,
        error:
          generated.error?.code === 'email_exists'
            ? 'Já existe uma conta com esse e-mail'
            : 'Não foi possível criar o convite | Tente de novo em instantes',
      };
    }
    userId = generated.data.user.id;
    manualLink = generated.data.properties.action_link;
  }

  // O registro na equipe passa pelo RLS de quem convida; se falhar, o convite é desfeito.
  const supabase = await createClient();
  const { error: insertError } = await supabase
    .from('team_members')
    .insert({ id: userId, name, email, role, is_admin: isAdmin });
  if (insertError) {
    await admin.auth.admin.deleteUser(userId);
    return { ok: false, error: 'Não foi possível cadastrar a pessoa na equipe' };
  }
  revalidatePath(TEAM_PATH);
  return { ok: true, manualLink };
}

export async function updateTeamMember(
  id: string,
  input: TeamMemberInput,
): Promise<TeamActionResult> {
  const me = await requireTeamAdmin();
  const parsed = teamMemberSchema.safeParse(input);
  if (!idSchema.safeParse(id).success || !parsed.success) {
    return { ok: false, error: 'Confira os dados da pessoa' };
  }
  // Sem isso, a última pessoa administradora poderia se trancar fora da equipe.
  if (id === me.id && !parsed.data.isAdmin) {
    return { ok: false, error: 'Você não pode tirar de si mesmo o acesso de administrador' };
  }
  const supabase = await createClient();
  const { error } = await supabase
    .from('team_members')
    .update({ name: parsed.data.name, role: parsed.data.role, is_admin: parsed.data.isAdmin })
    .eq('id', id);
  if (error) return { ok: false, error: 'Não foi possível salvar as mudanças' };
  revalidatePath(TEAM_PATH);
  return { ok: true };
}

export async function removeTeamMember(id: string): Promise<TeamActionResult> {
  const me = await requireTeamAdmin();
  if (!idSchema.safeParse(id).success) return { ok: false, error: 'Pessoa não encontrada' };
  if (id === me.id) return { ok: false, error: 'Você não pode remover a própria conta' };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: NO_SECRET_KEY };
  // Apagar a conta do Auth apaga a linha da equipe junto (on delete cascade).
  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { ok: false, error: 'Não foi possível remover a pessoa' };
  revalidatePath(TEAM_PATH);
  return { ok: true };
}

export async function setOwnPassword(input: PasswordInput): Promise<TeamActionResult> {
  await requireTeamMember();
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Confira a senha e a confirmação' };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return {
      ok: false,
      error:
        error.code === 'weak_password'
          ? 'Essa senha é fraca demais | Misture letras, números e símbolos'
          : 'Não foi possível salvar a senha | Tente de novo',
    };
  }
  redirect('/dashboard');
}
