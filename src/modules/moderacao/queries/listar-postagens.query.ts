import { Query } from '@nestjs/cqrs';
import { Usuario } from '../../../domain/tipos';
import { PostagemReadDto } from '../dtos/postagem-read.dto';

export class ListarPostagensQuery extends Query<PostagemReadDto[]> {
  constructor(public readonly leitor: Usuario) {
    super();
  }
}
