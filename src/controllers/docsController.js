const { Router } = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('../../docs/swagger.json');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'DocsController');
const router = Router();

/**
 * GET /api-docs.json
 * Especificação OpenAPI em JSON.
 */
router.get('/api-docs.json', (req, res) => {
  logger.debug('Servindo especificação OpenAPI');
  res.status(200).json(swaggerDocument);
});

/**
 * GET /api-docs
 * Interface do Swagger UI.
 */
router.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'API de Compras - Documentação',
    swaggerOptions: { persistAuthorization: true },
  }),
);

module.exports = router;
