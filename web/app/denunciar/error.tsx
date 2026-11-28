'use client';

import * as Sentry from '@sentry/nextjs';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect } from 'react';

export default function ErroDenunciar({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    Sentry.captureException(error, {
      tags: { tela: 'denunciar' },
      extra: { digest: error.digest, pagina: window.location.pathname },
    });
  }, [error]);

  function tentarNovamente() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="caixa-erro">
      <h2>Não foi possível carregar as postagens</h2>
      <p>O servidor de moderação não respondeu. Suas denúncias anteriores continuam registradas.</p>
      {error.digest && <small>Código do erro: {error.digest}</small>}
      <div className="acoes">
        <button className="btn" onClick={tentarNovamente}>
          Tentar novamente
        </button>
      </div>
    </div>
  );
}
