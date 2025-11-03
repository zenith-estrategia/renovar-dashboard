// This file configures the initialization of Sentry on the client.
// The added config here will be used whenever a users loads a page in their browser.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "@sentry/nextjs";

const isProd = process.env.NODE_ENV === "production";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,

  integrations: [Sentry.replayIntegration()],

  // Prod: reduzir custo de observabilidade; Dev: mais alto para debug
  tracesSampleRate: isProd ? 0.1 : 1,

  enableLogs: !isProd,

  // Replay: baixo em sessão; manter 100% on-error em prod
  replaysSessionSampleRate: isProd ? 0.02 : 0.1,
  replaysOnErrorSampleRate: 1.0,

  // Evitar envio de PII em produção por padrão
  sendDefaultPii: !isProd,
});

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;