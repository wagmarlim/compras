const database = require('../database/inMemoryDatabase');
const { createLogger } = require('../utils/logger');
const { version } = require('../../package.json');

const logger = createLogger('SERVICE', 'HealthService');

/**
 * Verifica a saúde da aplicação e de suas dependências (banco em memória).
 */
function check() {
  let databaseStatus;
  try {
    databaseStatus = { status: 'UP', tables: database.stats() };
  } catch (err) {
    logger.error('Falha ao verificar o banco de dados', { error: err });
    databaseStatus = { status: 'DOWN', error: err.message };
  }

  const healthy = databaseStatus.status === 'UP';
  const memory = process.memoryUsage();

  const result = {
    status: healthy ? 'UP' : 'DOWN',
    version,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    memory: {
      rssMB: Math.round(memory.rss / 1024 / 1024),
      heapUsedMB: Math.round(memory.heapUsed / 1024 / 1024),
    },
    checks: { database: databaseStatus },
  };

  if (healthy) logger.debug('Health check OK');
  else logger.error('Health check com falha', result);

  return { healthy, result };
}

module.exports = { check };
