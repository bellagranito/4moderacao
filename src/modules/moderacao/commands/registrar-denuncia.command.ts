import { Command } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';

export class RegistrarDenunciaCommand extends Command<number> {
  constructor(
    public readonly denunciante: Usuario,
    public readonly postagemId: number,
    public readonly motivo: string,
    public readonly descricao: string | null,
  ) {
    super();
  }
}
