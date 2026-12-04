import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolClient } from 'pg';
import { RepositorioEscrita } from './repositorio-escrita';

@Injectable()
export class Banco implements OnModuleDestroy {
  readonly pool = new Pool({
    connectionString: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/moderacao',
  });

  repositorio(): RepositorioEscrita {
    return new RepositorioEscrita(this.pool);
  }

  async transacao<T>(fn: (repo: RepositorioEscrita) => Promise<T>): Promise<T> {
    const cliente: PoolClient = await this.pool.connect();
    try {
      await cliente.query('BEGIN');
      const resultado = await fn(new RepositorioEscrita(cliente));
      await cliente.query('COMMIT');
      return resultado;
    } catch (erro) {
      await cliente.query('ROLLBACK');
      throw erro;
    } finally {
      cliente.release();
    }
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}
