import { Estado, Perfil, TipoPunicao } from './tipos';

export interface UsuarioReadDto {
  id: number;
  nome: string;
  perfil: Perfil;
  banido: boolean;
}

export interface PostagemReadDto {
  id: number;
  autor: string;
  conteudo: string;
  removida: boolean;
  podeDenunciar: boolean;
}

export interface CasoResumoReadDto {
  id: number;
  estado: Estado;
  faixaUrgencia: string;
  score: number;
  prazoRestante: string;
  slaVencido: boolean;
  trechoPostagem: string;
  autorPostagem: string;
  moderador: string | null;
  totalDenuncias: number;
}

export interface CasoDetalheReadDto {
  id: number;
  estado: Estado;
  faixaUrgencia: string;
  score: number;
  prazoSla: string;
  moderador: string | null;
  conteudoPostagem: string;
  autorPostagem: string;
  postagemRemovida: boolean;
  denuncias: { id: number; denunciante: string; motivo: string; descricao: string }[];
  historico: { id: number; de: string; para: Estado; autor: string; justificativa: string; quando: string }[];
  punicoes: { id: number; tipo: TipoPunicao; situacao: 'ativa' | 'revogada' }[];
  acoesPermitidas: string[];
}
