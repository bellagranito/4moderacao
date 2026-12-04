import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JulgarImprocedente } from '../../../domain/transicoes/julgar-improcedente';
import { Banco } from '../../../infrastructure/banco';
import { JulgarCasoImprocedenteCommand } from './julgar-caso-improcedente.command';
import { executarTransicao } from './executar-transicao';

@CommandHandler(JulgarCasoImprocedenteCommand)
export class JulgarCasoImprocedenteHandler implements ICommandHandler<JulgarCasoImprocedenteCommand> {
  private readonly transicao = new JulgarImprocedente();

  constructor(private readonly banco: Banco) {}

  execute(command: JulgarCasoImprocedenteCommand): Promise<number> {
    return executarTransicao(this.banco, this.transicao, command.casoId, command.ator, command.justificativa);
  }
}
