import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { EscalonarCasosVencidosCommand } from './commands/escalonar-casos-vencidos.command';

@Injectable()
export class AgendadorSla implements OnModuleInit, OnModuleDestroy {
  private temporizador?: NodeJS.Timeout;

  constructor(private readonly commandBus: CommandBus) {}

  onModuleInit() {
    const intervalo = Number(process.env.SLA_INTERVALO_MS ?? 60000);
    this.temporizador = setInterval(() => {
      this.commandBus
        .execute(new EscalonarCasosVencidosCommand())
        .catch((erro) => console.error('Falha ao verificar SLA:', erro.message));
    }, intervalo);
    this.temporizador.unref();
  }

  onModuleDestroy() {
    if (this.temporizador) clearInterval(this.temporizador);
  }
}
