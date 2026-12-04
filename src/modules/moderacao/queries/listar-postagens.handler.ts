import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Banco } from '../../../infrastructure/banco';
import { PostagemReadDto } from '../dtos/postagem-read.dto';
import { ListarPostagensQuery } from './listar-postagens.query';

const SQL = `
  SELECT p.id, u.nome AS autor, p.conteudo, p.removida,
         (NOT p.removida AND p.autor_id <> $1) AS pode_denunciar
  FROM postagens p JOIN usuarios u ON u.id = p.autor_id
  ORDER BY p.id`;

@QueryHandler(ListarPostagensQuery)
export class ListarPostagensHandler implements IQueryHandler<ListarPostagensQuery> {
  constructor(private readonly banco: Banco) {}

  async execute({ leitor }: ListarPostagensQuery): Promise<PostagemReadDto[]> {
    const resultado = await this.banco.pool.query(SQL, [leitor.id]);
    return resultado.rows.map((l) => ({
      id: l.id,
      autor: l.autor,
      conteudo: l.conteudo,
      removida: l.removida,
      podeDenunciar: l.pode_denunciar,
    }));
  }
}
