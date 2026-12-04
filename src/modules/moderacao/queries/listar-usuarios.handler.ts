import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Banco } from '../../../infrastructure/banco';
import { UsuarioReadDto } from '../dtos/usuario-read.dto';
import { ListarUsuariosQuery } from './listar-usuarios.query';

@QueryHandler(ListarUsuariosQuery)
export class ListarUsuariosHandler implements IQueryHandler<ListarUsuariosQuery> {
  constructor(private readonly banco: Banco) {}

  async execute(): Promise<UsuarioReadDto[]> {
    const resultado = await this.banco.pool.query('SELECT id, nome, perfil, banido FROM usuarios ORDER BY id');
    return resultado.rows;
  }
}
