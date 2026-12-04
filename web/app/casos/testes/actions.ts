'use server';

import { cookies } from 'next/headers';
import { julgarCasoProcedente } from '@/lib/commands';

export async function aplicarBanimento(formData: FormData) {
  const casoId = Number(formData.get('casoId'));

  try {
    await julgarCasoProcedente(casoId, 'Banimento aplicado pelo painel de testes', 'banimento');
  } catch (erro) {
    const motivo = erro instanceof Error ? erro.message : String(erro);
    throw new Error(`Falha ao aplicar banimento no caso #${casoId}: ${motivo}`);
  }
}

export async function derrubarSistema() {
  const cookieStore = await cookies();
  cookieStore.set('erro_global', '1', { path: '/' });
}
