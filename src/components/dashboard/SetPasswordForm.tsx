'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { setOwnPassword } from '@/features/team/actions';
import { MIN_PASSWORD_LENGTH, type PasswordInput, passwordSchema } from '@/features/team/password';

export function SetPasswordForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PasswordInput>({ resolver: zodResolver(passwordSchema) });

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await setOwnPassword(values);
      if (!result.ok) setServerError(result.error);
    });
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <TextField
        id="password"
        label="Nova senha"
        type="password"
        autoComplete="new-password"
        requirement="always"
        hint={`Pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`}
        error={errors.password?.message}
        {...register('password')}
      />
      <TextField
        id="confirmation"
        label="Repita a senha"
        type="password"
        autoComplete="new-password"
        requirement="always"
        error={errors.confirmation?.message}
        {...register('confirmation')}
      />
      {serverError && (
        <p
          role="alert"
          className="rounded-field border-2 border-danger px-4 py-3 font-semibold text-danger"
        >
          {serverError}
        </p>
      )}
      <Button type="submit" isLoading={isPending} loadingLabel="Salvando…" className="self-start">
        Salvar senha
      </Button>
    </form>
  );
}
