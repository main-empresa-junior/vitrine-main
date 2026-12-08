'use client';

import { useFormContext } from 'react-hook-form';

import { Checkbox } from '@/components/ui/Checkbox';
import { TextField } from '@/components/ui/TextField';
import { TEAM_LIMITS, type TeamMemberInput } from '@/features/team/schema';

type TeamMemberFieldsProps = {
  idPrefix: string;
};

// Nome, cargo e administração: os mesmos campos no convite e na edição (dentro de um FormProvider).
export function TeamMemberFields({ idPrefix }: TeamMemberFieldsProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext<TeamMemberInput>();

  return (
    <>
      <TextField
        id={`${idPrefix}-name`}
        label="Nome"
        requirement="always"
        autoComplete="off"
        maxLength={TEAM_LIMITS.name}
        error={errors.name?.message}
        {...register('name')}
      />
      <TextField
        id={`${idPrefix}-role`}
        label="Cargo na Main"
        requirement="always"
        placeholder="Ex.: Diretoria de Projetos"
        maxLength={TEAM_LIMITS.role}
        error={errors.role?.message}
        {...register('role')}
      />
      <Checkbox
        id={`${idPrefix}-admin`}
        label="Administra a equipe (pode convidar, editar e remover pessoas)"
        {...register('isAdmin')}
      />
    </>
  );
}
