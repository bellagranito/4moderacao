import { Command } from '@nestjs/cqrs';
import { TipoPunicao, Usuario } from '../../../domain/tipos';

export class JulgarCasoProcedenteCommand extends Command<number> {
  constructor(
    public readonly casoId: number,
    public readonly ator: Usuario,
    public readonly justificativa: string,
    public readonly punicao?: TipoPunicao,
  ) {
    super();
  }
}
