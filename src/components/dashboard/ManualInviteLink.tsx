'use client';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/ToastProvider';

type ManualInviteLinkProps = {
  email: string;
  link: string;
  onDone: () => void;
};

// Convite criado sem e-mail: quem convida copia o link e manda para a pessoa (WhatsApp, e-mail)
export function ManualInviteLink({ email, link, onDone }: ManualInviteLinkProps) {
  const showToast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      showToast('Link copiado', 'success');
    } catch {
      showToast('Não foi possível copiar | Selecione o link e copie', 'error');
    }
  }

  return (
    <div
      role="status"
      className="flex flex-col gap-4 rounded-card border-2 border-focus bg-surface p-6"
    >
      <p className="font-semibold">
        Convite criado para {email} | O Supabase não conseguiu mandar o e-mail, então envie este
        link para a pessoa
      </p>
      <TextField
        id="manual-invite-link"
        label="Link de convite (uso único)"
        value={link}
        readOnly
        onFocus={(event) => event.currentTarget.select()}
      />
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}>
          <Icon name="link" />
          Copiar link
        </Button>
        <Button variant="ghost" onClick={onDone}>
          Fechar
        </Button>
      </div>
    </div>
  );
}
