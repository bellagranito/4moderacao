import { Assumir } from './assumir';
import { Escalonar } from './escalonar';
import { JulgarImprocedente } from './julgar-improcedente';
import { JulgarProcedente } from './julgar-procedente';
import { Reverter } from './reverter';
import { Transicao } from './transicao';

export const TRANSICOES: Transicao[] = [
  new Assumir(),
  new Escalonar(),
  new JulgarProcedente(),
  new JulgarImprocedente(),
  new Reverter(),
];
