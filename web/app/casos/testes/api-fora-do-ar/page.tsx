import { CasoDaFila } from '@/lib/tipos';

const API_FORA_DO_AR = 'http://localhost:3999';

async function buscarCasos(): Promise<CasoDaFila[]> {
  try {
    const resposta = await fetch(API_FORA_DO_AR + '/casos', { cache: 'no-store' });
    return resposta.json();
  } catch {
    throw new Error('Falha ao buscar a fila de casos: API de moderação fora do ar (conexão recusada)');
  }
}

export default async function ApiForaDoArPage() {
  const casos = await buscarCasos();

  return (
    <ul>
      {casos.map((c) => (
        <li key={c.id}>
          #{c.id} - {c.estado}
        </li>
      ))}
    </ul>
  );
}
