import { cookies } from 'next/headers';
import { Usuario } from './tipos';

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

export async function chamarApi<T>(metodo: string, caminho: string, corpo?: unknown): Promise<T> {
  const usuarioId = await idDoUsuarioLogado();

  const resposta = await fetch(API_URL + caminho, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      'x-usuario-id': usuarioId,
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

export async function buscarUsuarios() {
  return chamarApi<Usuario[]>('GET', '/usuarios');
}

export async function usuarioAtual() {
  const usuarios = await buscarUsuarios();
  const id = Number(await idDoUsuarioLogado());
  return usuarios.find((u) => u.id === id) ?? usuarios[0];
}
