import { ButtonLink } from '@/components/ui/ButtonLink';
import { CONTACT_ADDRESS, CONTACT_CITY, CONTACT_EMAIL, contactMailto } from '@/lib/contact';
import { REQUEST_PROJECT_PATH } from '@/lib/site';

import { ContactItem } from './ContactItem';

export function SiteFooter() {
  return (
    <footer
      id="contato"
      aria-labelledby="contact-title"
      className="scroll-mt-24 border-t border-border bg-surface px-5 pt-16 pb-8 backdrop-blur-md sm:px-12 lg:px-24"
    >
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div className="flex flex-col items-start gap-4">
          <h2 id="contact-title" tabIndex={-1} className="font-display text-heading">
            Contato
          </h2>
          <p className="text-muted">Tem um projeto em mente? Conte para a gente.</p>
          <ButtonLink href={REQUEST_PROJECT_PATH}>Solicitar projeto</ButtonLink>
        </div>
        <>
          {CONTACT_EMAIL && (
            <ContactItem icon="mail" label="E-mail">
              <a
                href={contactMailto()}
                className="inline-flex min-h-11 items-center break-all underline underline-offset-4 hover:text-brand-glow"
              >
                {CONTACT_EMAIL}
              </a>
            </ContactItem>
          )}
          <ContactItem icon="mapPin" label="Onde estamos">
            <address className="not-italic">
              {CONTACT_ADDRESS}
              <br />
              {CONTACT_CITY}
            </address>
          </ContactItem>
        </>
      </div>
      <div className="mx-auto mt-14 flex max-w-6xl flex-col items-center gap-1 border-t border-border pt-8 text-center text-small text-muted">
        <p>Empresa Júnior de Ciência da Computação e Engenharia de Software (MAIN)</p>
        <p>Universidade Estadual de Maringá</p>
        <p>Vitrine desenvolvida pela MAIN</p>
      </div>
    </footer>
  );
}
