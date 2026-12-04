import { ErroDominio } from '../../../domain/erros';
import { TipoPunicao, Usuario } from '../../../domain/tipos';
import { Transicao } from '../../../domain/transicoes/transicao';
import { Banco } from '../../../infrastructure/banco';

export async function executarTransicao(
  banco: Banco,
  transicao: Transicao,
  casoId: number,
  ator: Usuario,
  justificativaInformada?: string,
  punicao?: TipoPunicao,
): Promise<number> {
  const justificativa = justificativaInformada?.trim() || transicao.justificativaPadrao || '';

  return banco.transacao(async (repo) => {
    const caso = await repo.travarCaso(casoId);
    if (!caso) throw new ErroDominio('NAO_ENCONTRADO', 'Caso não encontrado.');

    const permitidos = transicao.permissoes[caso.estado];
    if (!permitidos) {
      throw new ErroDominio(
        'TRANSICAO_INVALIDA',
        `A ação "${transicao.acao}" não pode ser feita em um caso ${caso.estado}.`,
      );
    }
    if (!permitidos.includes(ator.perfil)) {
      throw new ErroDominio(
        'SEM_PERMISSAO',
        `O perfil ${ator.perfil} não pode executar "${transicao.acao}" em um caso ${caso.estado}.`,
      );
    }

    const ctx = { caso, ator, justificativa, punicao, agora: new Date() };
    await transicao.validar(ctx, repo);
    const alteracao = await transicao.aplicar(ctx, repo);

    await repo.atualizarEstado(caso.id, transicao.destino, alteracao);
    await repo.gravarHistorico({
      idRegistro: caso.id,
      estadoAnterior: caso.estado,
      novoEstado: transicao.destino,
      autorId: ator.id,
      justificativa,
    });

    return caso.id;
  });
}
