const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

// Tempos da sessão do painel (documentados no README).
export const SESSION_LIMITS = {
  // Sem clique, tecla, rolagem ou toque por este tempo, a sessão é encerrada.
  inactivityMs: 30 * MINUTE_MS,
  // Antes de encerrar por inatividade, o aviso aparece com esta antecedência.
  warningMs: 2 * MINUTE_MS,
  // Com ou sem atividade, a sessão acaba este tempo depois do login.
  maxSessionMs: 8 * HOUR_MS,
  // Sem o registro de atividade, só um login deste tempo para cá conta como ativo.
  freshSignInMs: 2 * MINUTE_MS,
  // Com atividade na página (sem trocar de rota), o navegador avisa o servidor nesse intervalo.
  keepAliveMs: 5 * MINUTE_MS,
} as const;

// Cookie com o horário da última requisição ao painel; vence junto com a inatividade.
export const ACTIVITY_COOKIE = 'dashboard-activity';

export type SignOutReason = 'inactive' | 'expired' | 'elsewhere' | 'removed' | 'invite';

export const SIGN_OUT_REASONS: readonly SignOutReason[] = [
  'inactive',
  'expired',
  'elsewhere',
  'removed',
  'invite',
];

export const SIGN_OUT_MESSAGES: Record<SignOutReason, string> = {
  inactive: 'Sua sessão expirou por inatividade | Entre novamente',
  expired: 'Sua sessão chegou ao limite de 8 horas | Entre novamente',
  elsewhere: 'Você saiu do painel em outra aba | Entre novamente',
  removed: 'Seu acesso ao painel foi removido | Fale com a diretoria da Main se for um engano',
  invite:
    'O link do convite expirou ou já foi usado | Peça um novo convite a quem administra a equipe',
};

type AuthMethod = { method?: unknown; timestamp?: unknown };

// O claim amr do Supabase lista como a pessoa se autenticou, com o horário (em segundos) de cada
// método. O mais antigo, sem contar renovações de token, é o momento do login.
export function signedInAtMs(claims: { amr?: unknown }): number | null {
  if (!Array.isArray(claims.amr)) return null;
  const timestamps = claims.amr
    .filter(
      (entry: AuthMethod): entry is { method: string; timestamp: number } =>
        typeof entry?.method === 'string' &&
        entry.method !== 'token_refresh' &&
        typeof entry.timestamp === 'number',
    )
    .map((entry) => entry.timestamp * 1000);
  return timestamps.length > 0 ? Math.min(...timestamps) : null;
}

// Sem o horário do login não dá para garantir o limite: a sessão é tratada como vencida.
export function isSessionTooOld(claims: { amr?: unknown }, nowMs: number): boolean {
  const signedInAt = signedInAtMs(claims);
  return signedInAt === null || nowMs - signedInAt >= SESSION_LIMITS.maxSessionMs;
}

// Inatividade conferida no servidor: sem registro recente de atividade, a sessão acabou, mesmo que
// o navegador tenha ficado fechado (o aviso do painel só conta enquanto a página está aberta).
export function isInactiveOnServer(
  lastActivityMs: number | null,
  claims: { amr?: unknown },
  nowMs: number,
): boolean {
  if (lastActivityMs !== null) return nowMs - lastActivityMs >= SESSION_LIMITS.inactivityMs;
  const signedInAt = signedInAtMs(claims);
  return signedInAt === null || nowMs - signedInAt >= SESSION_LIMITS.freshSignInMs;
}

export type InactivityState =
  { kind: 'active' } | { kind: 'warning'; remainingMs: number } | { kind: 'expired' };

export function inactivityState(lastActivityMs: number, nowMs: number): InactivityState {
  const remainingMs = lastActivityMs + SESSION_LIMITS.inactivityMs - nowMs;
  if (remainingMs <= 0) return { kind: 'expired' };
  if (remainingMs <= SESSION_LIMITS.warningMs) return { kind: 'warning', remainingMs };
  return { kind: 'active' };
}

export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
