import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Reverter } from '../../../domain/transicoes/reverter';
import { Banco } from '../../../infrastructure/banco';
import { ReverterJulgamentoCommand } from './reverter-julgamento.command';
import { executarTransicao } from './executar-transicao';

@CommandHandler(ReverterJulgamentoCommand)
export class ReverterJulgamentoHandler implements ICommandHandler<ReverterJulgamentoCommand> {
  private readonly transicao = new Reverter();

  constructor(private readonly banco: Banco) {}

  execute(command: ReverterJulgamentoCommand): Promise<number> {
    return executarTransicao(this.banco, this.transicao, command.casoId, command.ator, command.justificativa);
  }
}
