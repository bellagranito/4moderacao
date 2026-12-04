import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Banco } from '../../../infrastructure/banco';
import { UsuarioReadDto } from '../dtos/usuario-read.dto';
import { BuscarUsuarioPorIdQuery } from './buscar-usuario-por-id.query';

@QueryHandler(BuscarUsuarioPorIdQuery)
export class BuscarUsuarioPorIdHandler implements IQueryHandler<BuscarUsuarioPorIdQuery> {
  constructor(private readonly banco: Banco) {}

  async execute({ id }: BuscarUsuarioPorIdQuery): Promise<UsuarioReadDto | null> {
    const resultado = await this.banco.pool.query('SELECT id, nome, perfil, banido FROM usuarios WHERE id = $1', [id]);
    return resultado.rows[0] ?? null;
  }
}
