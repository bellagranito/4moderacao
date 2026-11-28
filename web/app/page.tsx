import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/api';

export default async function Home() {
  const usuario = await usuarioAtual();
  redirect(usuario.perfil === 'usuario' ? '/denunciar' : '/casos');
}
