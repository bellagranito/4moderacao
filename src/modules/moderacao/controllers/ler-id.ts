import { ErroDominio } from '../../../domain/erros';

export function lerId(valor: string): number {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new ErroDominio('DADOS_INVALIDOS', 'Id inválido.');
  return id;
}
