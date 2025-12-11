import { Controller, Get, HttpCode } from '@nestjs/common';

@Controller('healthcheck')
export class HealthcheckController {
  // служебный API для мониторинга работоспособности сервиса
  @Get('/')
  @HttpCode(200)
  getHealthCheckStatus() {
    return { status: 'ok' };
  }
}
