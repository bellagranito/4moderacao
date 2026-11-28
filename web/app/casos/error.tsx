'use client';

import * as Sentry from '@sentry/nextjs';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useEffect } from 'react';

export default function ErroCasos({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    Sentry.captureException(error, {
      tags: { tela: 'casos' },
      extra: { digest: error.digest, pagina: window.location.pathname },
    });
  }, [error]);

  function tentarNovamente() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  let titulo = 'Não foi possível concluir a denúncia';
  let mensagem = 'Deu um erro ao processar o formulário. Nada foi enviado e nenhuma punição foi aplicada.';

  if (error.digest) {
    titulo = 'Não foi possível carregar os casos de moderação';
    mensagem =
      'O servidor de moderação não respondeu. Nenhum julgamento foi perdido: as ações só são gravadas quando a transação termina.';
  }

  return (
    <div className="caixa-erro">
      <h2>{titulo}</h2>
      <p>{mensagem}</p>
      {error.digest && <small>Código do erro: {error.digest}</small>}
      <div className="acoes">
        <button className="btn" onClick={tentarNovamente}>
          Tentar novamente
        </button>
        <Link href="/casos/testes" className="btn secundario">
          Voltar aos testes
        </Link>
      </div>
    </div>
  );
}
