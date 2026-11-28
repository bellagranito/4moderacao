'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import Aviso, { DadosAviso } from '@/components/Aviso';
import Modal from '@/components/Modal';
import { MOTIVOS, Postagem } from '@/lib/tipos';
import { registrarDenuncia } from './actions';

export default function ListaPostagens({ postagens }: { postagens: Postagem[] }) {
  const router = useRouter();
  const [selecionada, setSelecionada] = useState<Postagem | null>(null);
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [descricao, setDescricao] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<DadosAviso>(null);
  const fecharAviso = useCallback(() => setAviso(null), []);

  function abrirFormulario(postagem: Postagem) {
    setSelecionada(postagem);
    setMotivo(MOTIVOS[0]);
    setDescricao('');
  }

  async function enviar() {
    if (!selecionada) return;
    setEnviando(true);
    const r = await registrarDenuncia(selecionada.id, motivo, descricao);
    setEnviando(false);

    if ('erro' in r) {
      setAviso({ mensagem: r.erro, tipo: 'erro' });
      return;
    }
    setSelecionada(null);
    setAviso({ mensagem: r.mensagem, tipo: 'sucesso' });
    router.refresh();
  }

  return (
    <>
      <Aviso aviso={aviso} aoFechar={fecharAviso} />

      {postagens.map((p) => (
        <div key={p.id} className={p.removida ? 'cartao removida' : 'cartao'}>
          <div>
            <strong>{p.autorNome}</strong> <small>postagem #{p.id}</small>
            <p>{p.conteudo}</p>
            {p.removida && <small>Postagem removida pela moderação</small>}
          </div>
          {!p.removida && (
            <button className="btn perigo pequeno" onClick={() => abrirFormulario(p)}>
              Denunciar
            </button>
          )}
        </div>
      ))}

      {selecionada && (
        <Modal aoFechar={() => setSelecionada(null)}>
          <h3>Denunciar postagem #{selecionada.id}</h3>
          <div className="citacao">{selecionada.conteudo}</div>

          <label className="campo" htmlFor="motivo">
            Motivo
          </label>
          <select id="motivo" className="campo" value={motivo} onChange={(e) => setMotivo(e.target.value)}>
            {MOTIVOS.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>

          <label className="campo" htmlFor="descricao">
            Descrição (opcional)
          </label>
          <textarea
            id="descricao"
            className="campo"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />

          <div className="acoes">
            <button className="btn" onClick={enviar} disabled={enviando}>
              {enviando ? 'Enviando...' : 'Enviar denúncia'}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
