export type Perfil = 'usuario' | 'moderador' | 'supervisor' | 'sistema';

export type Estado =
  | 'RECEBIDA'
  | 'EM_ANALISE'
  | 'ESCALONADA'
  | 'PROCEDENTE'
  | 'IMPROCEDENTE'
  | 'REVERTIDA';

export const ESTADOS: Estado[] = [
  'RECEBIDA',
  'EM_ANALISE',
  'ESCALONADA',
  'PROCEDENTE',
  'IMPROCEDENTE',
  'REVERTIDA',
];

export const MOTIVOS = ['SPAM', 'FALSA_INFO', 'CONTEUDO_IMPROPRIO', 'ASSEDIO', 'DISCURSO_ODIO'];

export const NOMES_DAS_ACOES: Record<string, string> = {
  assumir: 'Assumir caso',
  escalonar: 'Escalonar',
  'julgar-procedente': 'Julgar procedente',
  'julgar-improcedente': 'Julgar improcedente',
  reverter: 'Reverter julgamento',
};

export interface Usuario {
  id: number;
  nome: string;
  perfil: Perfil;
  banido: boolean;
}

export interface Postagem {
  id: number;
  autorId: number;
  autorNome: string;
  conteudo: string;
  removida: boolean;
}

export interface CasoDaFila {
  id: number;
  estado: Estado;
  score: number;
  faixa: string;
  prazoSla: string;
  conteudoPostagem: string;
  autorPostagemNome: string;
  moderadorNome: string | null;
  totalDenuncias: number;
}

export interface DetalheDoCaso {
  caso: {
    id: number;
    estado: Estado;
    score: number;
    faixa: string;
    prazoSla: string;
  };
  postagem: Postagem;
  denuncias: {
    id: number;
    denuncianteNome: string;
    motivo: string;
    descricao: string | null;
  }[];
  historico: {
    id: number;
    estadoAnterior: Estado | null;
    novoEstado: Estado;
    autorNome: string;
    justificativa: string;
    timestamp: string;
  }[];
  punicoes: {
    id: number;
    tipo: string;
    ativa: boolean;
  }[];
  acoesPermitidas: string[];
}

export type Resultado = { mensagem: string } | { erro: string };
