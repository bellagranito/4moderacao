import { ErroDominio } from '../../../domain/erros';
import { Usuario } from '../../../domain/tipos';

export function exigirEquipeDeModeracao(usuario: Usuario) {
  if (usuario.perfil === 'usuario') {
    throw new ErroDominio('SEM_PERMISSAO', 'Somente a equipe de moderação acessa os casos.');
  }
}
