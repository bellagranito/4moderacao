'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import Aviso, { DadosAviso } from '@/components/Aviso';
import { ESTADOS } from '@/lib/tipos';
import { verificarSla } from './actions';

export default function BarraDaFila({ estado, podeVerificarSla }: { estado: string; podeVerificarSla: boolean }) {
  const router = useRouter();
  const [aviso, setAviso] = useState<DadosAviso>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);

  function filtrar(valor: string) {
    router.push(valor ? '/casos?estado=' + valor : '/casos');
  }

  async function clicarSla() {
    const r = await verificarSla();
    if ('erro' in r) {
      setAviso({ mensagem: r.erro, tipo: 'erro' });
    } else {
      setAviso({ mensagem: r.mensagem, tipo: 'sucesso' });
      router.refresh();
    }
  }

  return (
    <div className="barra">
      <Aviso aviso={aviso} aoFechar={fecharAviso} />
      <h2>Fila de casos</h2>
      <div>
        <select value={estado} onChange={(e) => filtrar(e.target.value)}>
          <option value="">Todos os estados</option>
          {ESTADOS.map((e) => (
            <option key={e} value={e}>
              {e}
            </option>
          ))}
        </select>{' '}
        {podeVerificarSla && (
          <button className="btn secundario" onClick={clicarSla}>
            Verificar SLA agora
          </button>
        )}
      </div>
    </div>
  );
}
