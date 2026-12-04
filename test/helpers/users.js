/**
 * Usuários de teste: dados de test/fixtures/users.json + credenciais do .env.
 * O primeiro usuário da lista é o usuário base: faz as escritas e os casos que
 * não dependem de quem faz a requisição.
 */
require('./env');
const { users: fixtureUsers } = require('../fixtures/users.json');

const users = fixtureUsers.map((user) => ({
  ...user,
  email: process.env[`${user.envPrefix}_EMAIL`],
  password: process.env[`${user.envPrefix}_PASSWORD`],
}));

const primaryUser = users[0];

function userByKey(key) {
  const user = users.find((u) => u.key === key);
  if (!user) throw new Error(`Usuário "${key}" não existe em test/fixtures/users.json`);
  return user;
}

/** Identificação do usuário nos títulos dos testes: nome e e-mail. */
const describeUser = (user) => `${user.name} (${user.email})`;

module.exports = { users, primaryUser, userByKey, describeUser };
