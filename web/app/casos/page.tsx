import Link from 'next/link';
import { listarCasosResumo, usuarioAtual } from '@/lib/queries';
import BarraDaFila from './BarraDaFila';

export default async function CasosPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const usuario = await usuarioAtual();

  if (usuario.perfil === 'usuario') {
    return <p className="vazio">Somente a equipe de moderação acessa a fila de casos.</p>;
  }

  const casos = await listarCasosResumo(estado);
  const podeVerificarSla = usuario.perfil === 'supervisor' || usuario.perfil === 'sistema';

  return (
    <section>
      <BarraDaFila estado={estado ?? ''} podeVerificarSla={podeVerificarSla} />

      <table>
        <thead>
          <tr>
            <th>Caso</th>
            <th>Postagem</th>
            <th>Denúncias</th>
            <th>Urgência</th>
            <th>Prazo (SLA)</th>
            <th>Estado</th>
            <th>Moderador</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {casos.length === 0 && (
            <tr>
              <td colSpan={8} className="vazio">
                Nenhum caso encontrado.
              </td>
            </tr>
          )}
          {casos.map((c) => (
            <tr key={c.id}>
              <td>#{c.id}</td>
              <td className="trecho">
                {c.trechoPostagem}
                <br />
                <small>de {c.autorPostagem}</small>
              </td>
              <td>{c.totalDenuncias}</td>
              <td>
                <span className={'tag faixa-' + c.faixaUrgencia}>{c.faixaUrgencia}</span> <small>{c.score} pts</small>
              </td>
              <td className={c.slaVencido ? 'vencido' : ''}>{c.prazoRestante}</td>
              <td>
                <span className={'tag estado-' + c.estado}>{c.estado}</span>
              </td>
              <td>{c.moderador ?? '-'}</td>
              <td>
                <Link href={`/casos/${c.id}`} className="btn pequeno">
                  Abrir
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
