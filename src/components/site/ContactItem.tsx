import type { ReactNode } from 'react';

import { Icon, type IconName } from '@/components/ui/Icon';

type ContactItemProps = {
  icon: IconName;
  label: string;
  children: ReactNode;
};

export function ContactItem({ icon, label, children }: ContactItemProps) {
  return (
    <div className="flex gap-4">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-strong text-brand-glow"
      >
        <Icon name={icon} />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-small font-semibold text-muted">{label}</h3>
        <div className="font-semibold">{children}</div>
      </div>
    </div>
  );
}
