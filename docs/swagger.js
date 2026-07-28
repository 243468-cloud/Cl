const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Chat API con Gemini',
      version: '1.0.0',
      description: 'API para interactuar con el modelo de lenguaje Gemini',
    },
    servers: [
      {
        url: 'http://localhost:3001',
        description: 'Servidor de desarrollo local',
      },
    ],
  },
  apis: ['./routes/*.js'], // Archivos que contienen anotaciones para Swagger
};

const swaggerSpec = swaggerJsdoc(options);

const setupSwagger = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
};

module.exports = setupSwagger;
