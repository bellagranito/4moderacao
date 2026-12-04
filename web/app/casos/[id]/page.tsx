import Link from 'next/link';
import { buscarCasoPorId } from '@/lib/queries';
import AcoesDoCaso from './AcoesDoCaso';

export default async function CasoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const caso = await buscarCasoPorId(id);

  return (
    <section className="detalhe">
      <Link href="/casos">&larr; Voltar para a fila</Link>

      <h3>
        Caso #{caso.id} <span className={'tag estado-' + caso.estado}>{caso.estado}</span>{' '}
        <span className={'tag faixa-' + caso.faixaUrgencia}>
          {caso.faixaUrgencia} - {caso.score} pts
        </span>
      </h3>
      <div className="citacao">
        {caso.conteudoPostagem}
        <br />
        <small>
          de {caso.autorPostagem}
          {caso.postagemRemovida ? ' - POSTAGEM REMOVIDA' : ''}
        </small>
      </div>
      <small>
        Prazo de SLA: {caso.prazoSla} | Moderador: {caso.moderador ?? '-'}
      </small>

      <h3>Denúncias ({caso.denuncias.length})</h3>
      <ul className="lista">
        {caso.denuncias.map((d) => (
          <li key={d.id}>
            <strong>{d.denunciante}</strong> - {d.motivo}
            {d.descricao ? ': ' + d.descricao : ''}
          </li>
        ))}
      </ul>

      {caso.punicoes.length > 0 && (
        <>
          <h3>Punições</h3>
          <ul className="lista">
            {caso.punicoes.map((p) => (
              <li key={p.id}>
                {p.tipo} - {p.situacao}
              </li>
            ))}
          </ul>
        </>
      )}

      <h3>Histórico</h3>
      <ul className="lista">
        {caso.historico.map((h) => (
          <li key={h.id}>
            {h.quando} - {h.de} &rarr; <strong>{h.para}</strong> por {h.autor}
            <br />
            <small>{h.justificativa}</small>
          </li>
        ))}
      </ul>

      <AcoesDoCaso casoId={caso.id} acoes={caso.acoesPermitidas} />
    </section>
  );
}
