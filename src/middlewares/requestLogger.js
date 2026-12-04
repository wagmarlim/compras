const crypto = require('crypto');
const requestContext = require('../utils/requestContext');
const { createLogger } = require('../utils/logger');

const logger = createLogger('MIDDLEWARE', 'RequestLogger');

/**
 * Atribui um ID único a cada requisição (ou reaproveita o header X-Request-Id recebido),
 * abre o contexto de requisição usado pelo logger e registra início e fim de cada chamada.
 */
function requestLogger(req, res, next) {
  const requestId = req.get('X-Request-Id') || crypto.randomUUID();
  const startedAt = process.hrtime.bigint();

  req.requestId = requestId;
  res.set('X-Request-Id', requestId);

  requestContext.run({ requestId }, () => {
    logger.info(`--> ${req.method} ${req.originalUrl}`, { ip: req.ip, userAgent: req.get('User-Agent') });

    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
      const meta = { status: res.statusCode, durationMs: Math.round(durationMs * 100) / 100 };
      const message = `<-- ${req.method} ${req.originalUrl}`;

      if (res.statusCode >= 500) logger.error(message, meta);
      else if (res.statusCode >= 400) logger.warn(message, meta);
      else logger.info(message, meta);
    });

    next();
  });
}

module.exports = requestLogger;
