import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ErroDominio } from '../../../domain/erros';
import { calcularPrazo, prazoAtualizado } from '../../../domain/sla';
import { MOTIVOS, Motivo } from '../../../domain/tipos';
import { calculadoraPadrao } from '../../../domain/urgencia';
import { Banco } from '../../../infrastructure/banco';
import { RegistrarDenunciaCommand } from './registrar-denuncia.command';

export const LIMITE_DENUNCIAS_POR_HORA = 10;

@CommandHandler(RegistrarDenunciaCommand)
export class RegistrarDenunciaHandler implements ICommandHandler<RegistrarDenunciaCommand> {
  constructor(private readonly banco: Banco) {}

  async execute(command: RegistrarDenunciaCommand): Promise<number> {
    const { denunciante, postagemId } = command;
    const motivo = command.motivo as Motivo;
    const descricao = command.descricao?.trim() || null;

    if (!Number.isInteger(postagemId) || postagemId <= 0) {
      throw new ErroDominio('DADOS_INVALIDOS', 'Informe a postagem denunciada.');
    }
    if (!MOTIVOS.includes(motivo)) {
      throw new ErroDominio('DADOS_INVALIDOS', `Motivo inválido. Use: ${MOTIVOS.join(', ')}`);
    }
    if (denunciante.perfil === 'sistema') {
      throw new ErroDominio('SEM_PERMISSAO', 'O usuário do sistema não faz denúncias.');
    }
    if (denunciante.banido) {
      throw new ErroDominio('REGRA_NEGOCIO', 'Usuários banidos não podem denunciar.');
    }

    return this.banco.transacao(async (repo) => {
      const postagem = await repo.buscarPostagem(postagemId);
      if (!postagem) throw new ErroDominio('NAO_ENCONTRADO', 'Postagem não encontrada.');
      if (postagem.removida) throw new ErroDominio('REGRA_NEGOCIO', 'Essa postagem já foi removida.');
      if (postagem.autorId === denunciante.id) {
        throw new ErroDominio('REGRA_NEGOCIO', 'Você não pode denunciar a própria postagem.');
      }

      await repo.travarLimiteDeDenuncias(denunciante.id);
      if ((await repo.contarDenunciasNaUltimaHora(denunciante.id)) >= LIMITE_DENUNCIAS_POR_HORA) {
        throw new ErroDominio(
          'REGRA_NEGOCIO',
          `Limite de ${LIMITE_DENUNCIAS_POR_HORA} denúncias por hora atingido.`,
        );
      }

      const agora = new Date();
      const novoCasoId = await repo.abrirCaso(postagem.id, calcularPrazo(agora, 0));
      const caso = await repo.travarCasoAbertoDaPostagem(postagem.id);
      if (!caso) {
        throw new ErroDominio('REGRA_NEGOCIO', 'O caso dessa postagem acabou de ser encerrado, tente novamente.');
      }

      if (novoCasoId !== null) {
        await repo.gravarHistorico({
          idRegistro: caso.id,
          estadoAnterior: null,
          novoEstado: 'RECEBIDA',
          autorId: denunciante.id,
          justificativa: 'Primeira denúncia da postagem',
        });
      }

      const inserida = await repo.inserirDenuncia(caso.id, denunciante.id, motivo, descricao);
      if (!inserida) {
        throw new ErroDominio('REGRA_NEGOCIO', 'Você já denunciou essa postagem.');
      }

      const denuncias = await repo.listarDenuncias(caso.id);
      const score = calculadoraPadrao.calcular({
        denuncias,
        punicoesAtivasDoAutor: await repo.contarPunicoesAtivas(postagem.autorId),
      });
      await repo.atualizarScoreEPrazo(caso.id, score, prazoAtualizado(caso.prazoSla, caso.criadoEm, score));

      return caso.id;
    });
  }
}
