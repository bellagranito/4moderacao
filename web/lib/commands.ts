import { enviar } from './api';
import { TipoPunicao } from './tipos';

type IdAfetado = { id: number };

export function registrarDenuncia(postagemId: number, motivo: string, descricao: string) {
  return enviar<IdAfetado>('/denuncias', { postagemId, motivo, descricao });
}

export function assumirCaso(casoId: number) {
  return enviar<IdAfetado>(`/casos/${casoId}/assumir`);
}

export function escalonarCaso(casoId: number, justificativa: string) {
  return enviar<IdAfetado>(`/casos/${casoId}/escalonar`, { justificativa });
}

export function julgarCasoProcedente(casoId: number, justificativa: string, punicao: TipoPunicao) {
  return enviar<IdAfetado>(`/casos/${casoId}/julgar-procedente`, { justificativa, punicao });
}

export function julgarCasoImprocedente(casoId: number, justificativa: string) {
  return enviar<IdAfetado>(`/casos/${casoId}/julgar-improcedente`, { justificativa });
}

export function reverterJulgamento(casoId: number, justificativa: string) {
  return enviar<IdAfetado>(`/casos/${casoId}/reverter`, { justificativa });
}

export function escalonarCasosVencidos() {
  return enviar<{ ids: number[] }>('/sla/executar');
}
