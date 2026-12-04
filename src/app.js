const express = require('express');
const requestLogger = require('./middlewares/requestLogger');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');
const healthController = require('./controllers/healthController');
const authController = require('./controllers/authController');
const productController = require('./controllers/productController');
const purchaseController = require('./controllers/purchaseController');
const docsController = require('./controllers/docsController');
const { createLogger } = require('./utils/logger');

const logger = createLogger('SERVER', 'App');

/**
 * Monta a aplicação Express (sem iniciar o servidor HTTP).
 * Separado de server.js para facilitar testes automatizados futuros.
 *
 * As rotas e verbos são registrados dentro de cada controller;
 * aqui apenas acoplamos os controllers na aplicação.
 */
function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(requestLogger);
  app.use(express.json({ limit: '100kb' }));

  const controllers = [healthController, docsController, authController, productController, purchaseController];
  controllers.forEach((controller) => app.use(controller));

  app.use(notFoundHandler);
  app.use(errorHandler);

  logger.debug('Aplicação Express configurada', { controllers: controllers.length });
  return app;
}

module.exports = createApp;
