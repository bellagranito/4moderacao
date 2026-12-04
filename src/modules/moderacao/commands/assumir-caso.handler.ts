import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Assumir } from '../../../domain/transicoes/assumir';
import { Banco } from '../../../infrastructure/banco';
import { AssumirCasoCommand } from './assumir-caso.command';
import { executarTransicao } from './executar-transicao';

@CommandHandler(AssumirCasoCommand)
export class AssumirCasoHandler implements ICommandHandler<AssumirCasoCommand> {
  private readonly transicao = new Assumir();

  constructor(private readonly banco: Banco) {}

  execute(command: AssumirCasoCommand): Promise<number> {
    return executarTransicao(this.banco, this.transicao, command.casoId, command.ator);
  }
}
