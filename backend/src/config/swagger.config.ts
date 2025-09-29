import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerCustomOptions, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
  const documentConfig = new DocumentBuilder()
    .setTitle('My Airways API')
    .setDescription('Comprehensive documentation for the My Airways flight booking platform API.')
    .setVersion('1.0.0')
    .setContact('My Airways', 'https://my-airways.com', 'support@my-airways.com')
    .addServer('http://localhost:3000/api', 'Local environment')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter JWT access token',
        name: 'Authorization',
        in: 'header',
      },
      'access-token',
    )
    .build();

  const swaggerCustomOptions: SwaggerCustomOptions = {
    customSiteTitle: 'My Airways • API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'list',
      tagsSorter: 'alpha',
    },
  };

  const document = SwaggerModule.createDocument(app, documentConfig);
  SwaggerModule.setup('api/docs', app, document, swaggerCustomOptions);
}
