'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import Aviso, { DadosAviso } from '@/components/Aviso';
import { NOMES_DAS_ACOES } from '@/lib/tipos';
import { executarAcao } from '../actions';

export default function AcoesDoCaso({ casoId, acoes }: { casoId: number; acoes: string[] }) {
  const router = useRouter();
  const [acao, setAcao] = useState('');
  const [justificativa, setJustificativa] = useState('');
  const [punicao, setPunicao] = useState('advertencia');
  const [aviso, setAviso] = useState<DadosAviso>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);

  const pedePunicao = acao === 'julgar-procedente';
  const pedeJustificativa = acao !== 'assumir';

  function escolher(nome: string) {
    setAcao(nome);
    setJustificativa('');
    setPunicao('advertencia');
  }

  async function confirmar() {
    const r = await executarAcao(
      casoId,
      acao,
      pedeJustificativa ? justificativa : undefined,
      pedePunicao ? punicao : undefined,
    );

    if ('erro' in r) {
      setAviso({ mensagem: r.erro, tipo: 'erro' });
      return;
    }
    setAviso({ mensagem: r.mensagem, tipo: 'sucesso' });
    setAcao('');
    router.refresh();
  }

  return (
    <>
      <Aviso aviso={aviso} aoFechar={fecharAviso} />

      <h3>Ações</h3>
      <div className="acoes">
        {acoes.length === 0 && <small>Nenhuma ação disponível para o seu perfil neste estado.</small>}
        {acoes.map((a) => (
          <button key={a} className={a === 'julgar-procedente' ? 'btn perigo' : 'btn'} onClick={() => escolher(a)}>
            {NOMES_DAS_ACOES[a]}
          </button>
        ))}
      </div>

      {acao && (
        <div className="form-acao">
          <h3>{NOMES_DAS_ACOES[acao]}</h3>

          {pedePunicao && (
            <>
              <label className="campo" htmlFor="punicao">
                Punição
              </label>
              <select id="punicao" className="campo" value={punicao} onChange={(e) => setPunicao(e.target.value)}>
                <option value="advertencia">Advertência</option>
                <option value="banimento">Banimento (somente supervisor)</option>
              </select>
            </>
          )}

          {pedeJustificativa ? (
            <>
              <label className="campo" htmlFor="justificativa">
                Justificativa (mínimo 10 caracteres)
              </label>
              <textarea
                id="justificativa"
                className="campo"
                value={justificativa}
                onChange={(e) => setJustificativa(e.target.value)}
              />
            </>
          ) : (
            <p>Você assume a responsabilidade por este caso.</p>
          )}

          <div className="acoes">
            <button className="btn" onClick={confirmar}>
              Confirmar
            </button>
          </div>
        </div>
      )}
    </>
  );
}
