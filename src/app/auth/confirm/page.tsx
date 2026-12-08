import type { Metadata } from 'next';

import { InviteConfirm } from '@/components/dashboard/InviteConfirm';
import { CssStarfield } from '@/components/site/CssStarfield';
import { MainContent } from '@/components/ui/MainContent';

export const metadata: Metadata = {
  title: 'Confirmar convite',
  robots: { index: false },
};

export default function InviteConfirmPage() {
  return (
    <MainContent
      data-theme="dark"
      className="flex min-h-dvh items-center justify-center px-5 text-foreground"
    >
      <CssStarfield />
      <h1 className="sr-only">Confirmar convite</h1>
      <InviteConfirm />
    </MainContent>
  );
}
