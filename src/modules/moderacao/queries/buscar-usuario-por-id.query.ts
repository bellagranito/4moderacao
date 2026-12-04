import { Query } from '@nestjs/cqrs';
import { UsuarioReadDto } from '../dtos/usuario-read.dto';

export class BuscarUsuarioPorIdQuery extends Query<UsuarioReadDto | null> {
  constructor(public readonly id: number) {
    super();
  }
}
