import Link from 'next/link';
import { chamarApi, usuarioAtual } from '@/lib/api';
import { textoDoPrazo } from '@/lib/formatar';
import { CasoDaFila } from '@/lib/tipos';
import BarraDaFila from './BarraDaFila';

export default async function CasosPage({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const usuario = await usuarioAtual();

  if (usuario.perfil === 'usuario') {
    return <p className="vazio">Somente a equipe de moderação acessa a fila de casos.</p>;
  }

  const casos = await chamarApi<CasoDaFila[]>('GET', '/casos' + (estado ? '?estado=' + estado : ''));
  const agora = new Date().getTime();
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
          {casos.map((c) => {
            const prazo = textoDoPrazo(c.estado, c.prazoSla, agora);
            return (
              <tr key={c.id}>
                <td>#{c.id}</td>
                <td className="trecho">
                  {c.conteudoPostagem}
                  <br />
                  <small>de {c.autorPostagemNome}</small>
                </td>
                <td>{c.totalDenuncias}</td>
                <td>
                  <span className={'tag faixa-' + c.faixa}>{c.faixa}</span> <small>{c.score} pts</small>
                </td>
                <td className={prazo === 'vencido' ? 'vencido' : ''}>{prazo}</td>
                <td>
                  <span className={'tag estado-' + c.estado}>{c.estado}</span>
                </td>
                <td>{c.moderadorNome ?? '-'}</td>
                <td>
                  <Link href={`/casos/${c.id}`} className="btn pequeno">
                    Abrir
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
