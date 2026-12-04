import { Query } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';
import { CasoDetalheReadDto } from '../dtos/caso-detalhe-read.dto';

export class BuscarCasoPorIdQuery extends Query<CasoDetalheReadDto> {
  constructor(
    public readonly id: number,
    public readonly leitor: Usuario,
  ) {
    super();
  }
}
