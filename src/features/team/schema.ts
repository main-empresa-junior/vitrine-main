import { z } from 'zod';

export const TEAM_LIMITS = { name: 80, role: 60 } as const;

export const teamMemberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome.')
    .max(TEAM_LIMITS.name, `Use até ${TEAM_LIMITS.name} caracteres.`),
  role: z
    .string()
    .trim()
    .min(1, 'Informe o cargo na Main.')
    .max(TEAM_LIMITS.role, `Use até ${TEAM_LIMITS.role} caracteres.`),
  isAdmin: z.boolean(),
});

export const inviteSchema = teamMemberSchema.extend({
  email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail válido.')),
});

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type InviteInput = z.input<typeof inviteSchema>;
