import { chamarApi } from '@/lib/api';
import { Postagem } from '@/lib/tipos';
import ListaPostagens from './ListaPostagens';

export default async function DenunciarPage() {
  const postagens = await chamarApi<Postagem[]>('GET', '/postagens');

  return (
    <section>
      <h2>Postagens</h2>
      <ListaPostagens postagens={postagens} />
    </section>
  );
}
