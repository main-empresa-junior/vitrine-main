'use client';

import { useFormContext } from 'react-hook-form';

import { Checkbox } from '@/components/ui/Checkbox';
import { Select } from '@/components/ui/Select';
import { TextField } from '@/components/ui/TextField';
import { TEAM_LIMITS, TEAM_ROLES, type TeamMemberInput } from '@/features/team/schema';

const ROLE_OPTIONS = [
  { value: '', label: 'Escolha o cargo' },
  ...TEAM_ROLES.map((role) => ({ value: role, label: role })),
];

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
      <Select
        id={`${idPrefix}-role`}
        label="Cargo na Main"
        requirement="always"
        options={ROLE_OPTIONS}
        error={errors.role?.message}
        {...register('role')}
      />
      <Checkbox id={`${idPrefix}-admin`} label="Administrador" {...register('isAdmin')} />
    </>
  );
}
