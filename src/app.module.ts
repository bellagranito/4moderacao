import { Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthGuard } from './common/auth.guard';
import { FiltroDeErros } from './common/filtro-de-erros';
import { ModeracaoModule } from './modules/moderacao/moderacao.module';

@Module({
  imports: [CqrsModule.forRoot(), ModeracaoModule],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_FILTER, useClass: FiltroDeErros },
  ],
})
export class AppModule {}
