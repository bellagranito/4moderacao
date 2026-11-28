import * as Sentry from '@sentry/nextjs';

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  release: 'moderacao-web@1.0.0',
  tracesSampleRate: 1.0,
});

Sentry.setTag('sistema', 'moderacao');

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
