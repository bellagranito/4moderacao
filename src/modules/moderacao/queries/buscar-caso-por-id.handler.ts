import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ErroDominio } from '../../../domain/erros';
import { faixaDoScore } from '../../../domain/sla';
import { TRANSICOES } from '../../../domain/transicoes';
import { Banco } from '../../../infrastructure/banco';
import { CasoDetalheReadDto } from '../dtos/caso-detalhe-read.dto';
import { exigirEquipeDeModeracao } from './acesso';
import { BuscarCasoPorIdQuery } from './buscar-caso-por-id.query';
import { dataHora } from './formatacao';

const SQL_CASO = `
  SELECT c.id, c.estado, c.score, c.prazo_sla, moderador.nome AS moderador,
         p.conteudo, p.removida, autor.nome AS autor
  FROM casos_moderacao c
  JOIN postagens p ON p.id = c.postagem_id
  JOIN usuarios autor ON autor.id = p.autor_id
  LEFT JOIN usuarios moderador ON moderador.id = c.moderador_id
  WHERE c.id = $1`;

const SQL_DENUNCIAS = `
  SELECT d.id, u.nome AS denunciante, d.motivo, d.descricao
  FROM denuncias d JOIN usuarios u ON u.id = d.denunciante_id
  WHERE d.caso_id = $1 ORDER BY d.criada_em, d.id`;

const SQL_HISTORICO = `
  SELECT h.id, h.estado_anterior, h.novo_estado, u.nome AS autor, h.justificativa, h.timestamp
  FROM historico_estados h JOIN usuarios u ON u.id = h.autor_id
  WHERE h.id_registro = $1 ORDER BY h.timestamp, h.id`;

const SQL_PUNICOES = 'SELECT id, tipo, ativa FROM punicoes WHERE caso_id = $1 ORDER BY id';

@QueryHandler(BuscarCasoPorIdQuery)
export class BuscarCasoPorIdHandler implements IQueryHandler<BuscarCasoPorIdQuery> {
  constructor(private readonly banco: Banco) {}

  async execute({ id, leitor }: BuscarCasoPorIdQuery): Promise<CasoDetalheReadDto> {
    exigirEquipeDeModeracao(leitor);

    const [caso, denuncias, historico, punicoes] = await Promise.all([
      this.banco.pool.query(SQL_CASO, [id]),
      this.banco.pool.query(SQL_DENUNCIAS, [id]),
      this.banco.pool.query(SQL_HISTORICO, [id]),
      this.banco.pool.query(SQL_PUNICOES, [id]),
    ]);

    const c = caso.rows[0];
    if (!c) throw new ErroDominio('NAO_ENCONTRADO', 'Caso não encontrado.');

    return {
      id: c.id,
      estado: c.estado,
      faixaUrgencia: faixaDoScore(c.score),
      score: c.score,
      prazoSla: dataHora(c.prazo_sla),
      moderador: c.moderador,
      conteudoPostagem: c.conteudo,
      autorPostagem: c.autor,
      postagemRemovida: c.removida,
      denuncias: denuncias.rows.map((d) => ({
        id: d.id,
        denunciante: d.denunciante,
        motivo: d.motivo,
        descricao: d.descricao ?? '',
      })),
      historico: historico.rows.map((h) => ({
        id: h.id,
        de: h.estado_anterior ?? 'início',
        para: h.novo_estado,
        autor: h.autor,
        justificativa: h.justificativa,
        quando: dataHora(h.timestamp),
      })),
      punicoes: punicoes.rows.map((p) => ({
        id: p.id,
        tipo: p.tipo,
        situacao: p.ativa ? 'ativa' : 'revogada',
      })),
      acoesPermitidas: TRANSICOES.filter((t) => t.permitePara(c.estado, leitor.perfil)).map((t) => t.acao),
    };
  }
}
