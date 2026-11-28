'use client';

export default function Modal({ aoFechar, children }: { aoFechar: () => void; children: React.ReactNode }) {
  return (
    <div className="fundo">
      <div className="janela">
        <button className="fechar" onClick={aoFechar}>
          &times;
        </button>
        {children}
      </div>
    </div>
  );
}
