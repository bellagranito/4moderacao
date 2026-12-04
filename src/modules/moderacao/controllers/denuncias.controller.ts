import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { UsuarioLogado } from '../../../common/auth.guard';
import { Usuario } from '../../../domain/tipos';
import { RegistrarDenunciaCommand } from '../commands/registrar-denuncia.command';

type CorpoDaDenuncia = {
  postagemId?: number;
  motivo?: string;
  descricao?: string;
};

@Controller('denuncias')
export class DenunciasController {
  constructor(private readonly commandBus: CommandBus) {}

  @Post()
  @HttpCode(201)
  async registrar(@UsuarioLogado() usuario: Usuario, @Body() corpo: CorpoDaDenuncia) {
    const command = new RegistrarDenunciaCommand(
      usuario,
      Number(corpo?.postagemId),
      String(corpo?.motivo ?? ''),
      typeof corpo?.descricao === 'string' ? corpo.descricao : null,
    );
    return { id: await this.commandBus.execute(command) };
  }
}
