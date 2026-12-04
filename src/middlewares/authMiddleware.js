const authService = require('../services/authService');
const requestContext = require('../utils/requestContext');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'AuthMiddleware');

/**
 * Exige um token JWT válido no header "Authorization: Bearer <token>".
 * Em caso de sucesso, disponibiliza o usuário autenticado em req.user.
 */
function authenticate(req, res, next) {
  const header = req.get('Authorization');

  if (!header) {
    logger.warn('Requisição sem header Authorization', { path: req.originalUrl });
    throw AppError.unauthorized('Token de autenticação não informado');
  }

  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    logger.warn('Header Authorization em formato inválido', { path: req.originalUrl });
    throw AppError.unauthorized('Formato do token inválido. Use: Bearer <token>');
  }

  const user = authService.authenticate(token);
  req.user = user;
  requestContext.set('userId', user.id);

  logger.debug('Usuário autenticado', { userId: user.id });
  next();
}

module.exports = authenticate;
