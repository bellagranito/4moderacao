import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { UsuarioLogado } from '../../../common/auth.guard';
import { TipoPunicao, Usuario } from '../../../domain/tipos';
import { AssumirCasoCommand } from '../commands/assumir-caso.command';
import { EscalonarCasoCommand } from '../commands/escalonar-caso.command';
import { JulgarCasoImprocedenteCommand } from '../commands/julgar-caso-improcedente.command';
import { JulgarCasoProcedenteCommand } from '../commands/julgar-caso-procedente.command';
import { ReverterJulgamentoCommand } from '../commands/reverter-julgamento.command';
import { BuscarCasoPorIdQuery } from '../queries/buscar-caso-por-id.query';
import { ListarCasosResumoQuery } from '../queries/listar-casos-resumo.query';
import { lerId } from './ler-id';

type CorpoDaAcao = {
  justificativa?: string;
  punicao?: TipoPunicao;
};

@Controller('casos')
export class CasosController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  listar(@UsuarioLogado() usuario: Usuario, @Query('estado') estado?: string) {
    return this.queryBus.execute(new ListarCasosResumoQuery(usuario, estado));
  }

  @Get(':id')
  buscar(@UsuarioLogado() usuario: Usuario, @Param('id') id: string) {
    return this.queryBus.execute(new BuscarCasoPorIdQuery(lerId(id), usuario));
  }

  @Post(':id/assumir')
  @HttpCode(200)
  async assumir(@UsuarioLogado() usuario: Usuario, @Param('id') id: string) {
    return { id: await this.commandBus.execute(new AssumirCasoCommand(lerId(id), usuario)) };
  }

  @Post(':id/escalonar')
  @HttpCode(200)
  async escalonar(@UsuarioLogado() usuario: Usuario, @Param('id') id: string, @Body() corpo: CorpoDaAcao) {
    const command = new EscalonarCasoCommand(lerId(id), usuario, texto(corpo?.justificativa));
    return { id: await this.commandBus.execute(command) };
  }

  @Post(':id/julgar-procedente')
  @HttpCode(200)
  async julgarProcedente(@UsuarioLogado() usuario: Usuario, @Param('id') id: string, @Body() corpo: CorpoDaAcao) {
    const command = new JulgarCasoProcedenteCommand(lerId(id), usuario, texto(corpo?.justificativa), corpo?.punicao);
    return { id: await this.commandBus.execute(command) };
  }

  @Post(':id/julgar-improcedente')
  @HttpCode(200)
  async julgarImprocedente(@UsuarioLogado() usuario: Usuario, @Param('id') id: string, @Body() corpo: CorpoDaAcao) {
    const command = new JulgarCasoImprocedenteCommand(lerId(id), usuario, texto(corpo?.justificativa));
    return { id: await this.commandBus.execute(command) };
  }

  @Post(':id/reverter')
  @HttpCode(200)
  async reverter(@UsuarioLogado() usuario: Usuario, @Param('id') id: string, @Body() corpo: CorpoDaAcao) {
    const command = new ReverterJulgamentoCommand(lerId(id), usuario, texto(corpo?.justificativa));
    return { id: await this.commandBus.execute(command) };
  }
}

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor : '';
}
