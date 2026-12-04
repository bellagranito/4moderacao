import { consultar, idDoUsuarioLogado } from './api';
import { CasoDetalheReadDto, CasoResumoReadDto, PostagemReadDto, UsuarioReadDto } from './dtos';

export function listarUsuarios() {
  return consultar<UsuarioReadDto[]>('/usuarios');
}

export async function usuarioAtual() {
  const usuarios = await listarUsuarios();
  const id = Number(await idDoUsuarioLogado());
  return usuarios.find((u) => u.id === id) ?? usuarios[0];
}

export function listarPostagens() {
  return consultar<PostagemReadDto[]>('/postagens');
}

export function listarCasosResumo(estado?: string) {
  return consultar<CasoResumoReadDto[]>('/casos' + (estado ? '?estado=' + estado : ''));
}

export function buscarCasoPorId(id: number | string) {
  return consultar<CasoDetalheReadDto>('/casos/' + id);
}
