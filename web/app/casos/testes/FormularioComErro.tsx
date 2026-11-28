'use client';

import { useState } from 'react';
import { MOTIVOS } from '@/lib/tipos';

export default function FormularioComErro() {
  const [motivo, setMotivo] = useState(MOTIVOS[0]);
  const [erro, setErro] = useState(false);

  if (erro) {
    throw new Error('Falha ao processar formulário no client');
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro(true);
  }

  return (
    <form onSubmit={enviar} className="form-teste">
      <select value={motivo} onChange={(e) => setMotivo(e.target.value)}>
        {MOTIVOS.map((m) => (
          <option key={m}>{m}</option>
        ))}
      </select>
      <button type="submit" className="btn">
        Enviar denúncia
      </button>
    </form>
  );
}
