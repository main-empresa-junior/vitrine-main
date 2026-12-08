import { createClient } from '@supabase/supabase-js';

import type { Database } from '@/types/database';

import { supabaseEnv } from './env';

import 'server-only';

// Chave secreta de administrador: ignora o RLS, então só serve para o que o Auth exige (convidar e
// remover contas) e só depois de conferir no servidor que quem pede é administrador da equipe.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!secretKey) return null;
  return createClient<Database>(supabaseEnv.url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
