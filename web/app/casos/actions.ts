'use server';

import { ErroApi } from '@/lib/api';
import {
  assumirCaso,
  escalonarCaso,
  escalonarCasosVencidos,
  julgarCasoImprocedente,
  julgarCasoProcedente,
  reverterJulgamento,
} from '@/lib/commands';
import { buscarCasoPorId } from '@/lib/queries';
import { Resultado, TipoPunicao } from '@/lib/tipos';

function enviarCommand(casoId: number, acao: string, justificativa: string, punicao: TipoPunicao) {
  switch (acao) {
    case 'assumir':
      return assumirCaso(casoId);
    case 'escalonar':
      return escalonarCaso(casoId, justificativa);
    case 'julgar-procedente':
      return julgarCasoProcedente(casoId, justificativa, punicao);
    case 'julgar-improcedente':
      return julgarCasoImprocedente(casoId, justificativa);
    case 'reverter':
      return reverterJulgamento(casoId, justificativa);
    default:
      throw new Error('Ação desconhecida: ' + acao);
  }
}

export async function executarAcao(
  casoId: number,
  acao: string,
  justificativa: string,
  punicao: TipoPunicao,
): Promise<Resultado> {
  try {
    const { id } = await enviarCommand(casoId, acao, justificativa, punicao);
    const caso = await buscarCasoPorId(id);
    return { mensagem: `Caso #${id} agora está ${caso.estado}.` };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}

export async function verificarSla(): Promise<Resultado> {
  try {
    const { ids } = await escalonarCasosVencidos();
    return { mensagem: `SLA verificado: ${ids.length} caso(s) escalonado(s).` };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}
