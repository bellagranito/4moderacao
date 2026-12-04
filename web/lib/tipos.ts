export type Perfil = 'usuario' | 'moderador' | 'supervisor' | 'sistema';

export type Estado = 'RECEBIDA' | 'EM_ANALISE' | 'ESCALONADA' | 'PROCEDENTE' | 'IMPROCEDENTE' | 'REVERTIDA';

export type TipoPunicao = 'advertencia' | 'banimento';

export const ESTADOS: Estado[] = ['RECEBIDA', 'EM_ANALISE', 'ESCALONADA', 'PROCEDENTE', 'IMPROCEDENTE', 'REVERTIDA'];

export const MOTIVOS = ['SPAM', 'FALSA_INFO', 'CONTEUDO_IMPROPRIO', 'ASSEDIO', 'DISCURSO_ODIO'];

export const NOMES_DAS_ACOES: Record<string, string> = {
  assumir: 'Assumir caso',
  escalonar: 'Escalonar',
  'julgar-procedente': 'Julgar procedente',
  'julgar-improcedente': 'Julgar improcedente',
  reverter: 'Reverter julgamento',
};

export type Resultado = { mensagem: string } | { erro: string };
