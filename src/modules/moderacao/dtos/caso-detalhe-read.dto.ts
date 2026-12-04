import { FaixaUrgencia } from '../../../domain/sla';
import { Estado, TipoPunicao } from '../../../domain/tipos';

export interface DenunciaDoCasoReadDto {
  id: number;
  denunciante: string;
  motivo: string;
  descricao: string;
}

export interface HistoricoDoCasoReadDto {
  id: number;
  de: string;
  para: Estado;
  autor: string;
  justificativa: string;
  quando: string;
}

export interface PunicaoDoCasoReadDto {
  id: number;
  tipo: TipoPunicao;
  situacao: 'ativa' | 'revogada';
}

export interface CasoDetalheReadDto {
  id: number;
  estado: Estado;
  faixaUrgencia: FaixaUrgencia;
  score: number;
  prazoSla: string;
  moderador: string | null;
  conteudoPostagem: string;
  autorPostagem: string;
  postagemRemovida: boolean;
  denuncias: DenunciaDoCasoReadDto[];
  historico: HistoricoDoCasoReadDto[];
  punicoes: PunicaoDoCasoReadDto[];
  acoesPermitidas: string[];
}
