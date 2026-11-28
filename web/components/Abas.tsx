'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Abas({ equipe }: { equipe: boolean }) {
  const caminho = usePathname();
  const naFila = caminho.startsWith('/casos') && !caminho.startsWith('/casos/testes');

  return (
    <nav className="abas">
      <Link href="/denunciar" className={caminho.startsWith('/denunciar') ? 'aba ativa' : 'aba'}>
        Denunciar
      </Link>
      {equipe && (
        <Link href="/casos" className={naFila ? 'aba ativa' : 'aba'}>
          Fila de casos
        </Link>
      )}
      <Link href="/casos/testes" className={caminho.startsWith('/casos/testes') ? 'aba ativa' : 'aba'}>
        Testes de erro
      </Link>
    </nav>
  );
}
