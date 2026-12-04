import { Command } from '@nestjs/cqrs';

export class EscalonarCasosVencidosCommand extends Command<number[]> {}
