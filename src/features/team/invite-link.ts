// O convite chega de dois jeitos: pelo link padrão do Supabase, que volta com a sessão depois do
// "#" (só o navegador vê), ou pelo modelo próprio com token_hash na consulta (precisa de SMTP).
export type InviteLink =
  | { kind: 'session'; accessToken: string; refreshToken: string }
  | { kind: 'tokenHash'; tokenHash: string }
  | { kind: 'error' };

export function readInviteLink(href: string): InviteLink {
  const url = new URL(href);
  const fragment = new URLSearchParams(url.hash.slice(1));
  const accessToken = fragment.get('access_token');
  const refreshToken = fragment.get('refresh_token');
  if (accessToken && refreshToken && fragment.get('type') === 'invite') {
    return { kind: 'session', accessToken, refreshToken };
  }
  const tokenHash = url.searchParams.get('token_hash');
  if (tokenHash && url.searchParams.get('type') === 'invite') {
    return { kind: 'tokenHash', tokenHash };
  }
  return { kind: 'error' };
}
