export function dataHora(valor: string) {
  return new Date(valor).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

export function textoDoPrazo(estado: string, prazoSla: string, agora: number) {
  if (['PROCEDENTE', 'IMPROCEDENTE', 'REVERTIDA', 'ESCALONADA'].includes(estado)) return '-';

  const restante = new Date(prazoSla).getTime() - agora;
  if (restante < 0) return 'vencido';

  const minutos = Math.floor(restante / 60000);
  const horas = Math.floor(minutos / 60);
  return horas > 0 ? `${horas}h ${minutos % 60}min` : `${minutos}min`;
}
