'use client';

import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/ToastProvider';
import { removeTeamMember } from '@/features/team/actions';

type RemoveMemberButtonProps = {
  id: string;
  name: string;
};

export function RemoveMemberButton({ id, name }: RemoveMemberButtonProps) {
  const showToast = useToast();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isPending, startTransition] = useTransition();

  function remove() {
    setIsConfirming(false);
    startTransition(async () => {
      const result = await removeTeamMember(id);
      showToast(
        result.ok ? `${name} saiu da equipe.` : result.error,
        result.ok ? 'success' : 'error',
      );
    });
  }

  return (
    <>
      <Button
        variant="dangerGhost"
        size="sm"
        isLoading={isPending}
        onClick={() => setIsConfirming(true)}
      >
        <Icon name="trash" />
        Remover<span className="sr-only"> {name}</span>
      </Button>
      <Dialog
        open={isConfirming}
        onClose={() => setIsConfirming(false)}
        title={`Remover ${name}?`}
        description="A conta é apagada e a pessoa perde o acesso ao painel na hora. Para voltar, é preciso um novo convite."
        actions={
          <>
            <Button variant="secondary" onClick={() => setIsConfirming(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={remove}>
              Remover
            </Button>
          </>
        }
      />
    </>
  );
}
