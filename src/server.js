const config = require('./config');
const createApp = require('./app');
const { seed } = require('./database/seed');
const { createLogger } = require('./utils/logger');

const logger = createLogger('SERVER', 'Server');

process.on('unhandledRejection', (reason) => {
  logger.error('Promise rejeitada sem tratamento', { error: reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Exceção não capturada. Encerrando o processo.', { error: err });
  process.exit(1);
});

seed();

const app = createApp();
const server = app.listen(config.port, () => {
  const baseUrl = `http://localhost:${config.port}`;
  logger.info('API de Compras iniciada', { env: config.env, port: config.port });
  logger.info(`Health check: ${baseUrl}/health`);
  logger.info(`Swagger UI:   ${baseUrl}/api-docs`);
});

server.on('error', (err) => {
  logger.error('Falha ao iniciar o servidor HTTP', { error: err });
  process.exit(1);
});

function shutdown(signal) {
  logger.info(`Sinal ${signal} recebido. Encerrando servidor...`);
  server.close(() => {
    logger.info('Servidor encerrado com sucesso');
    process.exit(0);
  });
  setTimeout(() => {
    logger.error('Encerramento forçado após timeout');
    process.exit(1);
  }, 10000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
