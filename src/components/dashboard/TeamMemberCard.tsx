'use client';

import { useState, useTransition } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { useToast } from '@/components/ui/ToastProvider';
import { updateTeamMember } from '@/features/team/actions';
import type { TeamMemberRow } from '@/features/team/queries';
import { isTeamRole, type TeamMemberInput, teamMemberSchema } from '@/features/team/schema';

import { RemoveMemberButton } from './RemoveMemberButton';
import { TeamMemberFields } from './TeamMemberFields';

type TeamMemberCardProps = {
  member: TeamMemberRow;
  isSelf: boolean;
};

export function TeamMemberCard({ member, isSelf }: TeamMemberCardProps) {
  const showToast = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const form = useForm<TeamMemberInput>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      name: member.name,
      isAdmin: member.is_admin,
      ...(isTeamRole(member.role) && { role: member.role }),
    },
  });

  const save = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateTeamMember(member.id, values);
      showToast(result.ok ? 'Dados atualizados' : result.error, result.ok ? 'success' : 'error');
      if (result.ok) setIsEditing(false);
    });
  });

  if (isEditing) {
    return (
      <Card>
        <FormProvider {...form}>
          <form onSubmit={save} noValidate className="flex flex-col gap-4">
            <p className="text-small break-all text-muted">{member.email}</p>
            <TeamMemberFields idPrefix={`member-${member.id}`} />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" isLoading={isPending} loadingLabel="Salvando…">
                Salvar
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
                Cancelar
              </Button>
            </div>
          </form>
        </FormProvider>
      </Card>
    );
  }

  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-display text-lead break-words">
            {member.name}
            {isSelf && <span className="text-muted"> (você)</span>}
          </h3>
          <p className="text-muted">{member.role}</p>
          <p className="text-small break-all text-muted">{member.email}</p>
        </div>
        {member.is_admin && <Badge tone="brand">Administra</Badge>}
      </div>
      <div className="mt-auto flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setIsEditing(true)}>
          <Icon name="pencil" />
          Editar<span className="sr-only"> {member.name}</span>
        </Button>
        {!isSelf && <RemoveMemberButton id={member.id} name={member.name} />}
      </div>
    </Card>
  );
}
