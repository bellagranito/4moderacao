import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Abas from '@/components/Abas';
import SeletorUsuario from '@/components/SeletorUsuario';
import { idDoUsuarioLogado } from '@/lib/api';
import { listarUsuarios } from '@/lib/queries';
import './globals.css';

export const metadata: Metadata = {
  title: 'Moderação de Conteúdo',
  description: 'Moderação de conteúdo e denúncias',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  if (cookieStore.get('erro_global')?.value === '1') {
    throw new Error('Erro no layout principal: sessão do moderador não carregou');
  }

  const usuarios = await listarUsuarios();
  const id = Number(await idDoUsuarioLogado());
  const atual = usuarios.find((u) => u.id === id) ?? usuarios[0];

  return (
    <html lang="pt-BR">
      <body>
        <header className="topo">
          <h1>Moderação de Conteúdo</h1>
          <SeletorUsuario usuarios={usuarios} atual={atual} />
        </header>
        <Abas equipe={atual.perfil !== 'usuario'} />
        <main>{children}</main>
      </body>
    </html>
  );
}
