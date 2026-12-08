import { type NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { SET_PASSWORD_PATH } from '@/features/team/constants';
import { createClient } from '@/lib/supabase/server';

const confirmSchema = z.object({
  token_hash: z.string().min(1),
  type: z.literal('invite'),
});

// O link do e-mail de convite traz um token de uso único: ele vira a sessão da pessoa convidada,
// que segue para definir a própria senha.
export async function GET(request: NextRequest) {
  const parsed = confirmSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  const failure = new URL('/dashboard/login?reason=invite', request.url);
  if (!parsed.success) return NextResponse.redirect(failure);

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp(parsed.data);
  if (error) return NextResponse.redirect(failure);
  return NextResponse.redirect(new URL(SET_PASSWORD_PATH, request.url));
}
