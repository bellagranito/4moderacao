import { Controller, Get } from '@nestjs/common';
import { QueryBus } from '@nestjs/cqrs';
import { Publico } from '../../../common/auth.guard';
import { ListarUsuariosQuery } from '../queries/listar-usuarios.query';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly queryBus: QueryBus) {}

  @Publico()
  @Get()
  listar() {
    return this.queryBus.execute(new ListarUsuariosQuery());
  }
}
