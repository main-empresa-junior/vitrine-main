import { WaitingOrbi } from '@/components/mascot/WaitingOrbi';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { fadeClasses } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';

type SceneLoadingCoverProps = {
  isActive: boolean;
};

// A home só aparece com os planetas prontos: até lá fica a mesma tela de espera do carregamento.
export function SceneLoadingCover({ isActive }: SceneLoadingCoverProps) {
  return (
    <>
      <div
        data-scene-loading={isActive || undefined}
        role="status"
        aria-hidden={!isActive || undefined}
        className={cn(
          'fixed inset-0 z-50 flex items-center justify-center bg-starfield px-5 text-foreground',
          fadeClasses(isActive, 'none'),
        )}
      >
        {isActive && <ProgressBar variant="top" />}
        <span className="sr-only">Carregando os projetos</span>
        {/* Sem atraso: continua a tela de espera do loading.tsx, sem o Orbi sumir e voltar. */}
        <WaitingOrbi />
      </div>
      {/* Sem JavaScript a cena nunca fica pronta: a página aparece sem a tela de espera. */}
      <noscript>
        <style>{'[data-scene-loading]{display:none}body{visibility:visible!important}'}</style>
      </noscript>
    </>
  );
}
