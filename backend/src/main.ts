import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({ origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',') });
  app.setGlobalPrefix('api');
  // Valida los DTO y descarta los campos que no estén declarados
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Documentación OpenAPI: queda disponible en /api/docs
  const config = new DocumentBuilder()
    .setTitle('PedidosSur API')
    .setDescription(
      'API REST de la Distribuidora Surcolombiana de Alimentos: productos, clientes, pedidos e inventario.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const documento = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, documento);

  const puerto = Number(process.env.PORT ?? 3100);
  await app.listen(puerto);
  console.log(`API en http://localhost:${puerto}/api  ·  Swagger en http://localhost:${puerto}/api/docs`);
}
bootstrap();
