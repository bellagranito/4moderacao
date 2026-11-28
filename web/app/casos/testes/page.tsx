import Link from 'next/link';
import { aplicarBanimento, derrubarSistema } from './actions';
import FormularioComErro from './FormularioComErro';

export default function TestesPage() {
  return (
    <section>
      <h2>Testes de erro</h2>
      <p>Cada teste causa um erro de propósito para verificar a tela de erro e o envio para o GlitchTip.</p>

      <div className="cartao-teste">
        <h3>Teste 1 - Erro no formulário de denúncia (client)</h3>
        <FormularioComErro />
      </div>

      <div className="cartao-teste">
        <h3>Teste 2 - API de moderação fora do ar (Server Component)</h3>
        <Link href="/casos/testes/api-fora-do-ar" className="btn">
          Abrir fila de casos
        </Link>
      </div>

      <div className="cartao-teste">
        <h3>Teste 3 - Erro ao aplicar banimento (Server Action)</h3>
        <form action={aplicarBanimento}>
          <input type="hidden" name="casoId" value="999999" />
          <button type="submit" className="btn perigo">
            Banir autor do caso #999999
          </button>
        </form>
      </div>

      <div className="cartao-teste critico">
        <h3>Teste 4 - Erro no layout principal (global-error)</h3>
        <form action={derrubarSistema}>
          <button type="submit" className="btn perigo">
            Derrubar sistema
          </button>
        </form>
      </div>
    </section>
  );
}
