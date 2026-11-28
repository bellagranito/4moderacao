'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';
import './global-error.css';

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useEffect(() => {
    Sentry.captureException(error, {
      level: 'fatal',
      tags: { tela: 'global-error' },
      extra: { digest: error.digest },
    });
  }, [error]);

  function recarregar() {
    document.cookie = 'erro_global=; Max-Age=0; path=/';
    window.location.reload();
  }

  return (
    <html lang="pt-BR">
      <body className="erro-global">
        <div className="erro-global-caixa">
          <h1>Moderação de Conteúdo fora do ar</h1>
          <p>
            Aconteceu um erro grave e o sistema não conseguiu carregar. Nenhuma denúncia ou julgamento foi perdido.
            Verifique se a API está rodando e tente recarregar.
          </p>
          {error.digest && <p className="codigo">Código do erro: {error.digest}</p>}
          <button onClick={recarregar}>Recarregar</button>
        </div>
      </body>
    </html>
  );
}
