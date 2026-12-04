'use client';

import * as Sentry from '@sentry/nextjs';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { UsuarioReadDto } from '@/lib/dtos';

export default function SeletorUsuario({ usuarios, atual }: { usuarios: UsuarioReadDto[]; atual: UsuarioReadDto }) {
  const router = useRouter();

  useEffect(() => {
    Sentry.setUser({ id: String(atual.id), username: atual.nome });
    Sentry.setTag('perfil', atual.perfil);
  }, [atual]);

  function trocarUsuario(id: string) {
    document.cookie = `usuarioId=${id}; path=/; max-age=31536000`;
    const novo = usuarios.find((u) => String(u.id) === id);
    router.push(novo && novo.perfil !== 'usuario' ? '/casos' : '/denunciar');
    router.refresh();
  }

  return (
    <div className="login">
      <label htmlFor="usuario">Entrar como</label>
      <select id="usuario" value={atual.id} onChange={(e) => trocarUsuario(e.target.value)}>
        {usuarios.map((u) => (
          <option key={u.id} value={u.id}>
            {u.nome}
          </option>
        ))}
      </select>
      <span className="selo">
        {atual.perfil}
        {atual.banido ? ' (banido)' : ''}
      </span>
    </div>
  );
}
