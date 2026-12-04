import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ErroDominio } from '../../../domain/erros';
import { Escalonar } from '../../../domain/transicoes/escalonar';
import { Banco } from '../../../infrastructure/banco';
import { EscalonarCasosVencidosCommand } from './escalonar-casos-vencidos.command';
import { executarTransicao } from './executar-transicao';

const JUSTIFICATIVA_AUTOMATICA = 'Escalonado automaticamente: prazo de SLA vencido.';

@CommandHandler(EscalonarCasosVencidosCommand)
export class EscalonarCasosVencidosHandler implements ICommandHandler<EscalonarCasosVencidosCommand> {
  private readonly transicao = new Escalonar();

  constructor(private readonly banco: Banco) {}

  async execute(): Promise<number[]> {
    const repo = this.banco.repositorio();
    const sistema = await repo.buscarUsuarioSistema();
    if (!sistema) throw new ErroDominio('NAO_ENCONTRADO', 'Usuário do sistema não cadastrado.');

    const ids = await repo.listarIdsDeCasosVencidos(new Date());
    const escalonados: number[] = [];

    for (const id of ids) {
      try {
        await executarTransicao(this.banco, this.transicao, id, sistema, JUSTIFICATIVA_AUTOMATICA);
        escalonados.push(id);
      } catch {
        continue;
      }
    }
    return escalonados;
  }
}
