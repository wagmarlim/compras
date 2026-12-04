const path = require('path');

/**
 * Configurações centrais da aplicação.
 * Todos os valores podem ser sobrescritos por variáveis de ambiente.
 */
const config = {
  port: Number(process.env.PORT) || 3000,
  env: process.env.NODE_ENV || 'development',

  jwt: {
    secret: process.env.JWT_SECRET || 'compras-api-segredo-de-desenvolvimento',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },

  bcrypt: {
    saltRounds: Number(process.env.BCRYPT_SALT_ROUNDS) || 10,
  },

  log: {
    level: process.env.LOG_LEVEL || 'debug',
    dir: process.env.LOG_DIR || path.resolve(__dirname, '..', '..', 'logs'),
    file: process.env.LOG_FILE || 'app.log',
    toFile: process.env.LOG_TO_FILE !== 'false',
  },
};

module.exports = config;
