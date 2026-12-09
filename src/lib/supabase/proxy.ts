import { type NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';

import {
  ACTIVITY_COOKIE,
  isInactiveOnServer,
  isSessionTooOld,
  SESSION_LIMITS,
} from '@/features/auth/session-limits';
import type { Database } from '@/types/database';

import { supabaseEnv } from './env';

const DASHBOARD_PATH = '/dashboard';
const LOGIN_PATH = '/dashboard/login';

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseEnv.url, supabaseEnv.publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Nada entre createServerClient e getClaims: isso dessincroniza a sessão e desloga ao acaso.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const { pathname, search } = request.nextUrl;
  const isLoginPage = pathname === LOGIN_PATH;

  const now = Date.now();

  // Limite de 8 horas desde o login, conferido aqui e não só no navegador.
  if (claims && isSessionTooOld(claims, now)) {
    await supabase.auth.signOut({ scope: 'local' });
    response.cookies.delete(ACTIVITY_COOKIE);
    return redirectKeepingCookies(request, response, LOGIN_PATH, { reason: 'expired' });
  }

  // 30 minutos sem nenhuma requisição ao painel (aba fechada, celular guardado): a sessão acaba.
  const lastActivity = Number(request.cookies.get(ACTIVITY_COOKIE)?.value);
  if (
    claims &&
    isInactiveOnServer(Number.isFinite(lastActivity) ? lastActivity : null, claims, now)
  ) {
    await supabase.auth.signOut({ scope: 'local' });
    response.cookies.delete(ACTIVITY_COOKIE);
    if (isLoginPage) return response;
    return redirectKeepingCookies(request, response, LOGIN_PATH, { reason: 'inactive' });
  }

  // Chegar ao login com um motivo (sessão vencida, acesso removido) encerra a sessão que sobrou.
  if (claims && isLoginPage && request.nextUrl.searchParams.has('reason')) {
    await supabase.auth.signOut({ scope: 'local' });
    return response;
  }

  const isSignedIn = Boolean(claims);

  if (!isSignedIn && !isLoginPage) {
    return redirectKeepingCookies(request, response, LOGIN_PATH, { next: pathname + search });
  }

  if (isSignedIn) {
    response.cookies.set(ACTIVITY_COOKIE, String(now), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_LIMITS.inactivityMs / 1000,
    });
  }

  if (isSignedIn && isLoginPage) {
    return redirectKeepingCookies(request, response, DASHBOARD_PATH);
  }

  return response;
}

function redirectKeepingCookies(
  request: NextRequest,
  response: NextResponse,
  pathname: string,
  searchParams: Record<string, string> = {},
): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = '';
  Object.entries(searchParams).forEach(([key, value]) => url.searchParams.set(key, value));

  const redirect = NextResponse.redirect(url);
  // Leva junto os cookies renovados, senão navegador e servidor ficam com sessões diferentes.
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}
