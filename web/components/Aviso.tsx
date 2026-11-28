'use client';

import { useEffect } from 'react';

export type DadosAviso = { mensagem: string; tipo: 'erro' | 'sucesso' } | null;

export default function Aviso({ aviso, aoFechar }: { aviso: DadosAviso; aoFechar: () => void }) {
  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(aoFechar, 6000);
    return () => clearTimeout(timer);
  }, [aviso, aoFechar]);

  if (!aviso) return null;

  return <div className={'aviso aviso-flutuante ' + aviso.tipo}>{aviso.mensagem}</div>;
}
