'use server';

import { ErroApi } from '@/lib/api';
import { registrarDenuncia } from '@/lib/commands';
import { Resultado } from '@/lib/tipos';

export async function denunciarPostagem(postagemId: number, motivo: string, descricao: string): Promise<Resultado> {
  try {
    const { id } = await registrarDenuncia(postagemId, motivo, descricao);
    return { mensagem: `Denúncia registrada no caso #${id}.` };
  } catch (erro) {
    if (erro instanceof ErroApi) return { erro: erro.message };
    throw erro;
  }
}
