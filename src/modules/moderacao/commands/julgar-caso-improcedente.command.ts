import { Command } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';

export class JulgarCasoImprocedenteCommand extends Command<number> {
  constructor(
    public readonly casoId: number,
    public readonly ator: Usuario,
    public readonly justificativa: string,
  ) {
    super();
  }
}
