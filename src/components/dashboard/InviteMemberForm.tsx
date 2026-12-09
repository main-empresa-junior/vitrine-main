'use client';

import { useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { useToast } from '@/components/ui/ToastProvider';
import { inviteTeamMember } from '@/features/team/actions';
import { type InviteInput, inviteSchema } from '@/features/team/schema';

import { ManualInviteLink } from './ManualInviteLink';
import { TeamMemberFields } from './TeamMemberFields';

// O cargo começa sem escolha: a lista abre em "Escolha o cargo".
const EMPTY_INVITE: Partial<InviteInput> = { name: '', email: '', isAdmin: false };

export function InviteMemberForm() {
  const showToast = useToast();
  const [isPending, startTransition] = useTransition();
  const [manualInvite, setManualInvite] = useState<{ email: string; link: string } | null>(null);
  const form = useForm<InviteInput>({
    resolver: zodResolver(inviteSchema),
    defaultValues: EMPTY_INVITE,
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await inviteTeamMember(values);
      if (result.ok) {
        if (result.manualLink) setManualInvite({ email: values.email, link: result.manualLink });
        else showToast(`Convite enviado para ${values.email}`, 'success');
        form.reset(EMPTY_INVITE);
      } else {
        showToast(result.error, 'error');
      }
    });
  });

  if (manualInvite) {
    return <ManualInviteLink {...manualInvite} onDone={() => setManualInvite(null)} />;
  }

  return (
    <FormProvider {...form}>
      <form
        onSubmit={onSubmit}
        noValidate
        className="flex flex-col gap-5 rounded-card border border-border bg-surface p-6"
      >
        <TextField
          id="invite-email"
          label="E-mail"
          type="email"
          autoComplete="off"
          requirement="always"
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />
        <TeamMemberFields idPrefix="invite" />
        <Button type="submit" isLoading={isPending} loadingLabel="Enviando…" className="self-start">
          Enviar convite
        </Button>
      </form>
    </FormProvider>
  );
}
