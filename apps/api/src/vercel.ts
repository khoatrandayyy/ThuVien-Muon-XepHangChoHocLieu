import { loadEnv } from './config/load-env';
loadEnv();

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';

type RequestHandler = (req: unknown, res: unknown) => unknown;

let handlerPromise: Promise<RequestHandler> | null = null;

function getHandler(): Promise<RequestHandler> {
  if (!handlerPromise) {
    handlerPromise = (async () => {
      const app = await NestFactory.create(AppModule);
      configureApp(app);
      await app.init();
      return app.getHttpAdapter().getInstance() as RequestHandler;
    })();
  }
  return handlerPromise;
}

export default async function handler(req: unknown, res: unknown): Promise<void> {
  const fn = await getHandler();
  fn(req, res);
}
