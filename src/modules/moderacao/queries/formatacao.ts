import { Estado } from '../../../domain/tipos';

const ESTADOS_SEM_PRAZO: Estado[] = ['ESCALONADA', 'PROCEDENTE', 'IMPROCEDENTE', 'REVERTIDA'];
const TAMANHO_DO_TRECHO = 90;

export function dataHora(valor: Date): string {
  return valor.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    dateStyle: 'short',
    timeStyle: 'short',
  });
}

export function prazoRestante(estado: Estado, prazoSla: Date, agora: Date): string {
  if (ESTADOS_SEM_PRAZO.includes(estado)) return '-';

  const restante = prazoSla.getTime() - agora.getTime();
  if (restante < 0) return 'vencido';

  const minutos = Math.floor(restante / 60000);
  const horas = Math.floor(minutos / 60);
  return horas > 0 ? `${horas}h ${minutos % 60}min` : `${minutos}min`;
}

export function trecho(texto: string): string {
  return texto.length > TAMANHO_DO_TRECHO ? texto.slice(0, TAMANHO_DO_TRECHO).trimEnd() + '...' : texto;
}
