import type { Metadata } from 'next';

import { InviteMemberForm } from '@/components/dashboard/InviteMemberForm';
import { TeamMemberCard } from '@/components/dashboard/TeamMemberCard';
import { MainContent } from '@/components/ui/MainContent';
import { requireTeamAdmin } from '@/features/auth/session';
import { getTeamMembers } from '@/features/team/queries';

export const metadata: Metadata = { title: 'Equipe' };

export default async function TeamPage() {
  const [me, members] = await Promise.all([requireTeamAdmin(), getTeamMembers()]);

  return (
    <MainContent className="flex flex-col gap-10">
      <div>
        <h1 className="font-display text-title">Equipe</h1>
        <p className="mt-2 max-w-prose text-muted">
          Quem pode entrar no painel | A pessoa convidada recebe um e-mail para criar a própria
          senha | Administradores também cuidam da equipe
        </p>
      </div>
      <section
        aria-labelledby="invite-title"
        className="mx-auto flex w-full max-w-2xl flex-col gap-4"
      >
        <h2 id="invite-title" className="font-display text-heading">
          Convidar pessoa
        </h2>
        <InviteMemberForm />
      </section>
      <section aria-labelledby="members-title" className="flex flex-col gap-4">
        <h2 id="members-title" className="font-display text-heading">
          Pessoas <span className="text-muted">({members.length})</span>
        </h2>
        <ul className="grid gap-4 md:grid-cols-2">
          {members.map((member) => (
            <li key={member.id}>
              <TeamMemberCard member={member} isSelf={member.id === me.id} />
            </li>
          ))}
        </ul>
      </section>
    </MainContent>
  );
}
