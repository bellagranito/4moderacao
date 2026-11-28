'use server';

import { cookies } from 'next/headers';
import { chamarApi } from '@/lib/api';

export async function aplicarBanimento(formData: FormData) {
  const casoId = formData.get('casoId');

  try {
    await chamarApi('POST', `/casos/${casoId}/acoes/julgar-procedente`, {
      justificativa: 'Banimento aplicado pelo painel de testes',
      punicao: 'banimento',
    });
  } catch (erro) {
    const motivo = erro instanceof Error ? erro.message : String(erro);
    throw new Error(`Falha ao aplicar banimento no caso #${casoId}: ${motivo}`);
  }
}

export async function derrubarSistema() {
  const cookieStore = await cookies();
  cookieStore.set('erro_global', '1', { path: '/' });
}
