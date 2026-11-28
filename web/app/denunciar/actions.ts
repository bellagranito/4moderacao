'use server';

import { ErroApi, chamarApi } from '@/lib/api';
import { Resultado } from '@/lib/tipos';

type RespostaDenuncia = {
  casoId: number;
  novoCaso: boolean;
  totalDenuncias: number;
};

export async function registrarDenuncia(postagemId: number, motivo: string, descricao: string): Promise<Resultado> {
  try {
    const r = await chamarApi<RespostaDenuncia>('POST', '/denuncias', { postagemId, motivo, descricao });
    const detalhe = r.novoCaso
      ? `Caso #${r.casoId} criado.`
      : `Agrupada ao caso #${r.casoId} (${r.totalDenuncias} denúncias).`;
    return { mensagem: 'Denúncia registrada. ' + detalhe };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}
