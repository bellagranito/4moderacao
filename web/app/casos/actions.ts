'use server';

import { ErroApi, chamarApi } from '@/lib/api';
import { Resultado } from '@/lib/tipos';

type RespostaAcao = {
  casoId: number;
  estadoAnterior: string;
  novoEstado: string;
};

type RespostaSla = {
  verificados: number;
  escalonados: number[];
};

export async function executarAcao(
  casoId: number,
  acao: string,
  justificativa?: string,
  punicao?: string,
): Promise<Resultado> {
  try {
    const r = await chamarApi<RespostaAcao>('POST', `/casos/${casoId}/acoes/${acao}`, { justificativa, punicao });
    return { mensagem: `Caso #${r.casoId}: ${r.estadoAnterior} -> ${r.novoEstado}` };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}

export async function verificarSla(): Promise<Resultado> {
  try {
    const r = await chamarApi<RespostaSla>('POST', '/sla/executar');
    return { mensagem: `SLA verificado: ${r.verificados} vencido(s), ${r.escalonados.length} escalonado(s).` };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}
