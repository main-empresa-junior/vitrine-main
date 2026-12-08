import { z } from 'zod';

export const TEAM_LIMITS = { name: 80 } as const;

export const TEAM_ROLES = [
  'Diretor de Projeto',
  'Diretor de Relação Interna',
  'Diretor de Relação Externa',
  'Gerente de Projeto',
  'Gerente de ESG',
  'Gerente de Inovação',
  'Gerente de GP',
  'Gerente de JF',
  'Gerente de Comercial',
  'Gerente de Marketing',
  'Assessor',
] as const;

export type TeamRole = (typeof TEAM_ROLES)[number];

// Contas antigas podem ter um cargo fora da lista (o provisório "[cargo]"), que precisa ser trocado.
export function isTeamRole(role: string): role is TeamRole {
  return (TEAM_ROLES as readonly string[]).includes(role);
}

export const teamMemberSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Informe o nome')
    .max(TEAM_LIMITS.name, `Use até ${TEAM_LIMITS.name} caracteres`),
  role: z.enum(TEAM_ROLES, { error: 'Escolha o cargo' }),
  isAdmin: z.boolean(),
});

export const inviteSchema = teamMemberSchema.extend({
  email: z.string().trim().toLowerCase().pipe(z.email('Informe um e-mail válido')),
});

export type TeamMemberInput = z.infer<typeof teamMemberSchema>;
export type InviteInput = z.input<typeof inviteSchema>;
