import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 10;

export const passwordSchema = z
  .object({
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`)
      .max(72, 'Use até 72 caracteres.'),
    confirmation: z.string(),
  })
  .refine((values) => values.password === values.confirmation, {
    path: ['confirmation'],
    message: 'As senhas não são iguais.',
  });

export type PasswordInput = z.infer<typeof passwordSchema>;
