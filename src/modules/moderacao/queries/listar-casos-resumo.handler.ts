import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ErroDominio } from '../../../domain/erros';
import { faixaDoScore } from '../../../domain/sla';
import { ESTADOS, Estado } from '../../../domain/tipos';
import { Banco } from '../../../infrastructure/banco';
import { CasoResumoReadDto } from '../dtos/caso-resumo-read.dto';
import { exigirEquipeDeModeracao } from './acesso';
import { prazoRestante, trecho } from './formatacao';
import { ListarCasosResumoQuery } from './listar-casos-resumo.query';

const SQL = `
  SELECT c.id, c.estado, c.score, c.prazo_sla,
         p.conteudo, autor.nome AS autor, moderador.nome AS moderador,
         count(d.id)::int AS total_denuncias
  FROM casos_moderacao c
  JOIN postagens p ON p.id = c.postagem_id
  JOIN usuarios autor ON autor.id = p.autor_id
  LEFT JOIN usuarios moderador ON moderador.id = c.moderador_id
  LEFT JOIN denuncias d ON d.caso_id = c.id
  WHERE ($1::text IS NULL OR c.estado = $1)
  GROUP BY c.id, p.conteudo, autor.nome, moderador.nome
  ORDER BY c.score DESC, c.criado_em ASC`;

@QueryHandler(ListarCasosResumoQuery)
export class ListarCasosResumoHandler implements IQueryHandler<ListarCasosResumoQuery> {
  constructor(private readonly banco: Banco) {}

  async execute({ leitor, estado }: ListarCasosResumoQuery): Promise<CasoResumoReadDto[]> {
    exigirEquipeDeModeracao(leitor);
    if (estado && !ESTADOS.includes(estado as Estado)) {
      throw new ErroDominio('DADOS_INVALIDOS', `Estado inválido: ${estado}`);
    }

    const resultado = await this.banco.pool.query(SQL, [estado || null]);
    const agora = new Date();

    return resultado.rows.map((l) => {
      const prazo = prazoRestante(l.estado, l.prazo_sla, agora);
      return {
        id: l.id,
        estado: l.estado,
        faixaUrgencia: faixaDoScore(l.score),
        score: l.score,
        prazoRestante: prazo,
        slaVencido: prazo === 'vencido',
        trechoPostagem: trecho(l.conteudo),
        autorPostagem: l.autor,
        moderador: l.moderador,
        totalDenuncias: l.total_denuncias,
      };
    });
  }
}
