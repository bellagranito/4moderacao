import Link from 'next/link';
import { chamarApi } from '@/lib/api';
import { dataHora } from '@/lib/formatar';
import { DetalheDoCaso } from '@/lib/tipos';
import AcoesDoCaso from './AcoesDoCaso';

export default async function CasoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { caso, postagem, denuncias, historico, punicoes, acoesPermitidas } = await chamarApi<DetalheDoCaso>(
    'GET',
    '/casos/' + id,
  );

  return (
    <section className="detalhe">
      <Link href="/casos">&larr; Voltar para a fila</Link>

      <h3>
        Caso #{caso.id} <span className={'tag estado-' + caso.estado}>{caso.estado}</span>{' '}
        <span className={'tag faixa-' + caso.faixa}>
          {caso.faixa} - {caso.score} pts
        </span>
      </h3>
      <div className="citacao">
        {postagem.conteudo}
        <br />
        <small>
          de {postagem.autorNome}
          {postagem.removida ? ' - POSTAGEM REMOVIDA' : ''}
        </small>
      </div>
      <small>Prazo de SLA: {dataHora(caso.prazoSla)}</small>

      <h3>Denúncias ({denuncias.length})</h3>
      <ul className="lista">
        {denuncias.map((d) => (
          <li key={d.id}>
            <strong>{d.denuncianteNome}</strong> - {d.motivo}
            {d.descricao ? ': ' + d.descricao : ''}
          </li>
        ))}
      </ul>

      {punicoes.length > 0 && (
        <>
          <h3>Punições</h3>
          <ul className="lista">
            {punicoes.map((p) => (
              <li key={p.id}>
                {p.tipo} - {p.ativa ? 'ativa' : 'revogada'}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Histórico</h3>
      <ul className="lista">
        {historico.map((h) => (
          <li key={h.id}>
            {dataHora(h.timestamp)} - {h.estadoAnterior ?? 'início'} &rarr; <strong>{h.novoEstado}</strong> por{' '}
            {h.autorNome}
            <br />
            <small>{h.justificativa}</small>
          </li>
        ))}
      </ul>

      <AcoesDoCaso casoId={caso.id} acoes={acoesPermitidas} />
    </section>
  );
}
