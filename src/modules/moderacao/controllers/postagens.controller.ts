import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { UsuarioLogado } from '../../../common/auth.guard';
import { Usuario } from '../../../domain/tipos';
import { ListarPostagensQuery } from '../queries/listar-postagens.query';

@Controller('postagens')
export class PostagensController {
  constructor(private readonly queryBus: QueryBus) {}

  @Get()
  listar(@UsuarioLogado() usuario: Usuario) {
    return this.queryBus.execute(new ListarPostagensQuery(usuario));
  }
}
