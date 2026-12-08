// "always": o formulário não envia sem o campo; "publish": só a publicação exige.
export type FieldRequirement = 'always' | 'publish';

const REQUIREMENT_LABELS: Record<FieldRequirement, string> = {
  always: 'obrigatório',
  publish: 'obrigatório para publicar',
};

type RequiredMarkProps = {
  requirement: FieldRequirement;
};

// O asterisco vermelho é só visual; o leitor de tela ouve a palavra.
export function RequiredMark({ requirement }: RequiredMarkProps) {
  return (
    <>
      <span aria-hidden="true" className="ms-0.5 text-danger">
        *
      </span>
      <span className="sr-only"> ({REQUIREMENT_LABELS[requirement]})</span>
    </>
  );
}
