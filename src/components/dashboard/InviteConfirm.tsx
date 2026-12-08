'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

import { WaitingOrbi } from '@/components/mascot/WaitingOrbi';
import { SET_PASSWORD_PATH } from '@/features/team/constants';
import { readInviteLink } from '@/features/team/invite-link';
import { createClient } from '@/lib/supabase/client';

const INVALID_INVITE_PATH = '/dashboard/login?reason=invite';

// Transforma o link do convite em sessão (nos cookies) e leva a pessoa a criar a senha.
export function InviteConfirm() {
  const router = useRouter();

  useEffect(() => {
    const link = readInviteLink(window.location.href);
    // Tira os tokens da barra de endereço e do histórico antes de qualquer outra coisa.
    window.history.replaceState(null, '', window.location.pathname);

    async function confirm() {
      const supabase = createClient();
      const { error } =
        link.kind === 'session'
          ? await supabase.auth.setSession({
              access_token: link.accessToken,
              refresh_token: link.refreshToken,
            })
          : link.kind === 'tokenHash'
            ? await supabase.auth.verifyOtp({ type: 'invite', token_hash: link.tokenHash })
            : { error: true };
      router.replace(error ? INVALID_INVITE_PATH : SET_PASSWORD_PATH);
    }
    void confirm();
  }, [router]);

  return (
    <div role="status" className="flex flex-col items-center gap-4">
      <WaitingOrbi />
      <p className="text-lead">Confirmando seu convite…</p>
    </div>
  );
}
