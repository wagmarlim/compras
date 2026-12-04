/**
 * Carrega o .env da raiz do projeto antes dos testes (configurado em .mocharc.json)
 * e garante que todas as variáveis necessárias foram definidas, inclusive as
 * credenciais de cada usuário de test/fixtures/users.json.
 */
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });
const { users } = require('../fixtures/users.json');

const REQUIRED = [
  'API_BASE_URL',
  'NEW_USER_PASSWORD',
  ...users.flatMap(({ envPrefix }) => [`${envPrefix}_EMAIL`, `${envPrefix}_PASSWORD`]),
];

const missing = REQUIRED.filter((name) => !process.env[name]);
if (missing.length) {
  throw new Error(
    `Variáveis ausentes no .env: ${missing.join(', ')}. Copie .env.example para .env e preencha os valores.`,
  );
}

module.exports = {
  baseUrl: process.env.API_BASE_URL,
  newUserPassword: process.env.NEW_USER_PASSWORD,
};
