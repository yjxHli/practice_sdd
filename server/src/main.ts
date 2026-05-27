import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { join } from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.useStaticAssets(join(__dirname, '..', 'uploads'), { prefix: '/uploads/' });

  const config = new DocumentBuilder()
    .setTitle('Recruitment API')
    .setDescription('Recruitment Platform API')
    .setVersion('1.0')
    .addServer('/api/v1')
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Companies', 'Company management')
    .addTag('Jobs', 'Job listings')
    .addTag('Resumes', 'Resume management')
    .addTag('Applications', 'Application lifecycle')
    .addTag('Approvals', 'Interview approval')
    .addTag('Notifications', 'User notifications')
    .addTag('Admin', 'Admin panel')
    .addTag('File Upload', 'File upload/download')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.SERVER_PORT || 3000);
}
bootstrap();
