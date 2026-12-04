import { Query } from '@nestjs/cqrs';
import { UsuarioReadDto } from '../dtos/usuario-read.dto';

export class ListarUsuariosQuery extends Query<UsuarioReadDto[]> {}
