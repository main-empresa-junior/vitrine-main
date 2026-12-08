type RequiredLegendProps = {
  children: string;
};

// Legenda visual do asterisco; cada campo já diz "obrigatório" para leitores de tela.
export function RequiredLegend({ children }: RequiredLegendProps) {
  return (
    <p aria-hidden="true" className="text-small text-muted">
      <span className="text-danger">*</span> {children}
    </p>
  );
}
