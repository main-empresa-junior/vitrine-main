import { describe, expect, it } from 'vitest';

import { passwordSchema } from './password';
import { inviteSchema, teamMemberSchema } from './schema';

describe('inviteSchema', () => {
  it('accepts a complete invite and normalizes the e-mail', () => {
    const invite = inviteSchema.parse({
      name: ' Ana Lima ',
      email: ' Ana@UEM.br ',
      role: 'Diretoria de Projetos',
      isAdmin: false,
    });
    expect(invite).toEqual({
      name: 'Ana Lima',
      email: 'ana@uem.br',
      role: 'Diretoria de Projetos',
      isAdmin: false,
    });
  });

  it('requires name, role and a valid e-mail', () => {
    const result = inviteSchema.safeParse({ name: '', email: 'ana@', role: ' ', isAdmin: true });
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path[0]).sort()).toEqual([
      'email',
      'name',
      'role',
    ]);
  });
});

describe('teamMemberSchema', () => {
  it('limits the role to 60 characters', () => {
    const result = teamMemberSchema.safeParse({ name: 'Ana', role: 'x'.repeat(61), isAdmin: true });
    expect(result.success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('needs at least 10 characters and a matching confirmation', () => {
    expect(passwordSchema.safeParse({ password: 'curta', confirmation: 'curta' }).success).toBe(
      false,
    );
    const mismatch = passwordSchema.safeParse({
      password: 'senha-longa-1',
      confirmation: 'senha-longa-2',
    });
    expect(mismatch.error?.issues[0]?.path).toEqual(['confirmation']);
    expect(
      passwordSchema.safeParse({ password: 'senha-longa-1', confirmation: 'senha-longa-1' })
        .success,
    ).toBe(true);
  });
});
