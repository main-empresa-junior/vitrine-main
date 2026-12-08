import { ButtonLink } from '@/components/ui/ButtonLink';
import { CONTACT_ADDRESS, CONTACT_EMAIL, contactMailto } from '@/lib/contact';
import { REQUEST_PROJECT_PATH } from '@/lib/site';

export function SiteFooter() {
  return (
    <footer
      id="contato"
      aria-labelledby="contact-title"
      className="scroll-mt-24 border-t border-border bg-surface px-5 py-16 backdrop-blur-md sm:px-12 lg:px-24"
    >
      <h2 id="contact-title" tabIndex={-1} className="font-display text-heading">
        Contato
      </h2>
      <dl className="mt-6 grid gap-6 sm:grid-cols-2">
        {CONTACT_EMAIL && (
          <div className="flex flex-col gap-1">
            <dt className="text-small font-semibold text-muted">E-mail</dt>
            <dd>
              <a
                href={contactMailto()}
                className="inline-flex min-h-11 items-center font-semibold break-all underline underline-offset-4 hover:text-brand-glow"
              >
                {CONTACT_EMAIL}
              </a>
            </dd>
          </div>
        )}
        <div className="flex flex-col gap-1">
          <dt className="text-small font-semibold text-muted">Onde estamos</dt>
          <dd className="flex min-h-11 items-center font-semibold">{CONTACT_ADDRESS}</dd>
        </div>
      </dl>
      <ButtonLink href={REQUEST_PROJECT_PATH} className="mt-8">
        Solicitar projeto
      </ButtonLink>
      <p className="mt-10 text-small text-muted">
        Main, empresa júnior de Ciência da Computação e Engenharia de Software da UEM.
      </p>
    </footer>
  );
}
