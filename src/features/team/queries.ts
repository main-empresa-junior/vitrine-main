import { requireTeamAdmin } from '@/features/auth/session';
import { createClient } from '@/lib/supabase/server';
import type { Database } from '@/types/database';

import 'server-only';

export type TeamMemberRow = Database['public']['Tables']['team_members']['Row'];

export async function getTeamMembers(): Promise<TeamMemberRow[]> {
  await requireTeamAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase.from('team_members').select('*').order('name');
  if (error) throw new Error('Não foi possível carregar a equipe.');
  return data;
}
