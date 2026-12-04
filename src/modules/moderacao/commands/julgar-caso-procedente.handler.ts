import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { JulgarProcedente } from '../../../domain/transicoes/julgar-procedente';
import { Banco } from '../../../infrastructure/banco';
import { JulgarCasoProcedenteCommand } from './julgar-caso-procedente.command';
import { executarTransicao } from './executar-transicao';

@CommandHandler(JulgarCasoProcedenteCommand)
export class JulgarCasoProcedenteHandler implements ICommandHandler<JulgarCasoProcedenteCommand> {
  private readonly transicao = new JulgarProcedente();

  constructor(private readonly banco: Banco) {}

  execute(command: JulgarCasoProcedenteCommand): Promise<number> {
    const { casoId, ator, justificativa, punicao } = command;
    return executarTransicao(this.banco, this.transicao, casoId, ator, justificativa, punicao);
  }
}
