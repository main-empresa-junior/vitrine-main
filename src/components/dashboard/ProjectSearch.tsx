'use client';

import { type FormEvent, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { TextField } from '@/components/ui/TextField';

type ProjectSearchProps = {
  isFiltering: boolean;
  onSearch: (query: string) => void;
};

// A busca só vale ao enviar (botão ou Enter), não a cada tecla.
export function ProjectSearch({ isFiltering, onSearch }: ProjectSearchProps) {
  const [draft, setDraft] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearch(draft);
  }

  function clear() {
    setDraft('');
    onSearch('');
  }

  return (
    <form role="search" onSubmit={submit} className="flex max-w-md flex-col gap-2">
      <div className="flex items-end gap-2">
        <div className="min-w-0 flex-1">
          <TextField
            id="project-search"
            label="Buscar por nome"
            type="search"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </div>
        <Button type="submit" variant="secondary" className="px-0" aria-label="Buscar">
          <Icon name="search" />
        </Button>
        {isFiltering && (
          <Button variant="ghost" className="px-0" onClick={clear} aria-label="Limpar busca">
            <Icon name="close" />
          </Button>
        )}
      </div>
      {isFiltering && (
        <p className="text-small text-muted">A ordem só pode ser mudada sem busca.</p>
      )}
    </form>
  );
}
