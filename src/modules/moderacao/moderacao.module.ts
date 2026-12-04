import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { Banco } from '../../infrastructure/banco';
import { AgendadorSla } from './agendador-sla';
import { AssumirCasoHandler } from './commands/assumir-caso.handler';
import { EscalonarCasoHandler } from './commands/escalonar-caso.handler';
import { EscalonarCasosVencidosHandler } from './commands/escalonar-casos-vencidos.handler';
import { JulgarCasoImprocedenteHandler } from './commands/julgar-caso-improcedente.handler';
import { JulgarCasoProcedenteHandler } from './commands/julgar-caso-procedente.handler';
import { RegistrarDenunciaHandler } from './commands/registrar-denuncia.handler';
import { ReverterJulgamentoHandler } from './commands/reverter-julgamento.handler';
import { CasosController } from './controllers/casos.controller';
import { DenunciasController } from './controllers/denuncias.controller';
import { PostagensController } from './controllers/postagens.controller';
import { SlaController } from './controllers/sla.controller';
import { UsuariosController } from './controllers/usuarios.controller';
import { BuscarCasoPorIdHandler } from './queries/buscar-caso-por-id.handler';
import { BuscarUsuarioPorIdHandler } from './queries/buscar-usuario-por-id.handler';
import { ListarCasosResumoHandler } from './queries/listar-casos-resumo.handler';
import { ListarPostagensHandler } from './queries/listar-postagens.handler';
import { ListarUsuariosHandler } from './queries/listar-usuarios.handler';

const COMMAND_HANDLERS = [
  RegistrarDenunciaHandler,
  AssumirCasoHandler,
  EscalonarCasoHandler,
  JulgarCasoProcedenteHandler,
  JulgarCasoImprocedenteHandler,
  ReverterJulgamentoHandler,
  EscalonarCasosVencidosHandler,
];

const QUERY_HANDLERS = [
  ListarCasosResumoHandler,
  BuscarCasoPorIdHandler,
  ListarPostagensHandler,
  ListarUsuariosHandler,
  BuscarUsuarioPorIdHandler,
];

@Module({
  imports: [CqrsModule],
  controllers: [UsuariosController, PostagensController, DenunciasController, CasosController, SlaController],
  providers: [Banco, AgendadorSla, ...COMMAND_HANDLERS, ...QUERY_HANDLERS],
})
export class ModeracaoModule {}
