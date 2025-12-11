import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as dotenv from 'dotenv';
import { AppLoggerService } from './modules/logger/logger.service';
import { LoggerInterceptor } from './modules/logger/logger.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe, VersioningType } from '@nestjs/common';

dotenv.config();
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //Влкючение версионности роутов
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  //Настройка сваггера
  const config = new DocumentBuilder()
    .setTitle('SOUL API ')
    .setVersion('1.0. - 2.0.')
    .build();

  const options = {
    ignoreGlobalPrefix: true,
    extraModels: [],
  };

  const document = SwaggerModule.createDocument(app, config, options);

  // Вручную добавляем префиксы версий для Swagger
  Object.values(document.paths).forEach((path: any) => {
    for (const method in path) {
      if (path[method]['x-version']) {
        const versions = Array.isArray(path[method]['x-version'])
          ? path[method]['x-version']
          : [path[method]['x-version']];

        versions.forEach((version) => {
          const versionedPath = `/v${version}${path[method].path}`;
          document.paths[versionedPath] = document.paths[versionedPath] || {};
          document.paths[versionedPath][method] = path[method];
        });

        delete path[method];
      }
    }
  });

  SwaggerModule.setup('docs', app, document);

  //Подключение ValidationPipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  //Включение логгера
  const logger = app.get(AppLoggerService);
  app.useGlobalInterceptors(new LoggerInterceptor(logger));
  await app.listen(process.env.PORT ?? 3000);
}

// eslint-disable-next-line @typescript-eslint/no-floating-promises
bootstrap();
