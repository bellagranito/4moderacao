import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Escalonar } from '../../../domain/transicoes/escalonar';
import { Banco } from '../../../infrastructure/banco';
import { EscalonarCasoCommand } from './escalonar-caso.command';
import { executarTransicao } from './executar-transicao';

@CommandHandler(EscalonarCasoCommand)
export class EscalonarCasoHandler implements ICommandHandler<EscalonarCasoCommand> {
  private readonly transicao = new Escalonar();

  constructor(private readonly banco: Banco) {}

  execute(command: EscalonarCasoCommand): Promise<number> {
    return executarTransicao(this.banco, this.transicao, command.casoId, command.ator, command.justificativa);
  }
}
