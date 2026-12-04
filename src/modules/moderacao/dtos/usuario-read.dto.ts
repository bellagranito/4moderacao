import { Perfil } from '../../../domain/tipos';

export interface UsuarioReadDto {
  id: number;
  nome: string;
  perfil: Perfil;
  banido: boolean;
}
