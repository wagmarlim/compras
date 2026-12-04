const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'ErrorHandler');

/**
 * Responde 404 para qualquer rota não registrada.
 */
function notFoundHandler(req, res, next) {
  next(AppError.notFound(`Rota ${req.method} ${req.originalUrl} não encontrada`));
}

/**
 * Tratamento centralizado de erros. Todas as respostas de erro seguem o formato:
 * { "error": { "message": "...", "details": ..., "requestId": "..." } }
 */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  let statusCode = 500;
  let message = 'Erro interno do servidor';
  let details;

  if (err instanceof AppError) {
    ({ statusCode, message, details } = err);
    logger.warn(`Erro de aplicação: ${message}`, { statusCode, details });
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'JSON inválido no corpo da requisição';
    logger.warn(message, { error: err.message });
  } else {
    logger.error('Erro inesperado', { error: err, method: req.method, path: req.originalUrl });
  }

  const body = { error: { message, requestId: req.requestId } };
  if (details !== undefined) body.error.details = details;

  res.status(statusCode).json(body);
}

module.exports = { notFoundHandler, errorHandler };
