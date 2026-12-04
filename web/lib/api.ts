import { cookies } from 'next/headers';

const API_URL = process.env.API_URL ?? 'http://localhost:3000';

export class ErroApi extends Error {
  constructor(
    mensagem: string,
    public status: number,
  ) {
    super(mensagem);
  }
}

export async function idDoUsuarioLogado() {
  const cookieStore = await cookies();
  return cookieStore.get('usuarioId')?.value ?? '1';
}

async function chamar<T>(metodo: 'GET' | 'POST', caminho: string, corpo?: unknown): Promise<T> {
  const resposta = await fetch(API_URL + caminho, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      'x-usuario-id': await idDoUsuarioLogado(),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
    cache: 'no-store',
  });

  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new ErroApi(dados?.mensagem ?? 'Erro ' + resposta.status, resposta.status);
  }
  return dados;
}

export function consultar<T>(caminho: string): Promise<T> {
  return chamar<T>('GET', caminho);
}

export function enviar<T>(caminho: string, corpo?: unknown): Promise<T> {
  return chamar<T>('POST', caminho, corpo);
}
