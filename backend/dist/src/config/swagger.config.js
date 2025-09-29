"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSwagger = setupSwagger;
const swagger_1 = require("@nestjs/swagger");
function setupSwagger(app) {
    const documentConfig = new swagger_1.DocumentBuilder()
        .setTitle('My Airways API')
        .setDescription('Comprehensive documentation for the My Airways flight booking platform API.')
        .setVersion('1.0.0')
        .setContact('My Airways', 'https://my-airways.com', 'support@my-airways.com')
        .addServer('http://localhost:3000/api', 'Local environment')
        .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter JWT access token',
        name: 'Authorization',
        in: 'header',
    }, 'access-token')
        .build();
    const swaggerCustomOptions = {
        customSiteTitle: 'My Airways • API Docs',
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            docExpansion: 'list',
            tagsSorter: 'alpha',
        },
    };
    const document = swagger_1.SwaggerModule.createDocument(app, documentConfig);
    swagger_1.SwaggerModule.setup('api/docs', app, document, swaggerCustomOptions);
}
//# sourceMappingURL=swagger.config.js.map