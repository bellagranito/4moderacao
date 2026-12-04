import { listarPostagens } from '@/lib/queries';
import ListaPostagens from './ListaPostagens';

export default async function DenunciarPage() {
  const postagens = await listarPostagens();

  return (
    <section>
      <h2>Postagens</h2>
      <ListaPostagens postagens={postagens} />
    </section>
  );
}
