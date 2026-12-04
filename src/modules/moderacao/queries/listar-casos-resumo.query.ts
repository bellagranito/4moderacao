import { Query } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';
import { CasoResumoReadDto } from '../dtos/caso-resumo-read.dto';

export class ListarCasosResumoQuery extends Query<CasoResumoReadDto[]> {
  constructor(
    public readonly leitor: Usuario,
    public readonly estado?: string,
  ) {
    super();
  }
}
