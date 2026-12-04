import { FaixaUrgencia } from '../../../domain/sla';
import { Estado } from '../../../domain/tipos';

export interface CasoResumoReadDto {
  id: number;
  estado: Estado;
  faixaUrgencia: FaixaUrgencia;
  score: number;
  prazoRestante: string;
  slaVencido: boolean;
  trechoPostagem: string;
  autorPostagem: string;
  moderador: string | null;
  totalDenuncias: number;
}
