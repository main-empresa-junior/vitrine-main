import type { Metadata } from 'next';

import { SetPasswordForm } from '@/components/dashboard/SetPasswordForm';
import { MainContent } from '@/components/ui/MainContent';

export const metadata: Metadata = { title: 'Definir senha' };

export default function SetPasswordPage() {
  return (
    <MainContent className="flex max-w-md flex-col gap-6">
      <div>
        <h1 className="font-display text-title">Definir senha</h1>
        <p className="mt-2 text-muted">
          Escolha a senha que você vai usar para entrar no painel da Main.
        </p>
      </div>
      <SetPasswordForm />
    </MainContent>
  );
}
