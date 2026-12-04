import { Command } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';

export class AssumirCasoCommand extends Command<number> {
  constructor(
    public readonly casoId: number,
    public readonly ator: Usuario,
  ) {
    super();
  }
}
