import { Controller, HttpCode, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UsuarioLogado } from '../../../common/auth.guard';
import { ErroDominio } from '../../../domain/erros';
import { Usuario } from '../../../domain/tipos';
import { EscalonarCasosVencidosCommand } from '../commands/escalonar-casos-vencidos.command';

@Controller('sla')
export class SlaController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post('executar')
  @HttpCode(200)
  async executar(@UsuarioLogado() usuario: Usuario) {
    if (usuario.perfil !== 'supervisor' && usuario.perfil !== 'sistema') {
      throw new ErroDominio('SEM_PERMISSAO', 'Somente supervisor ou sistema executa a verificação de SLA.');
    }
    return { ids: await this.commandBus.execute(new EscalonarCasosVencidosCommand()) };
  }
}
