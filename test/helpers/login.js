/**
 * Login reutilizável.
 * - login(user): autentica e devolve o token JWT.
 * - getToken(user): faz o login uma única vez por usuário na execução e reaproveita o token.
 */
const { expect } = require('chai');
const { api } = require('./api');

async function login({ email, password }) {
  const res = await api.post('/auth/login').send({ email, password });

  expect(res.status, `Falha no login de ${email}: ${JSON.stringify(res.body)}`).to.equal(200);
  expect(res.body).to.have.property('token').that.is.a('string').and.is.not.empty;

  return res.body.token;
}

const tokens = new Map();

async function getToken(user) {
  if (!tokens.has(user.email)) tokens.set(user.email, await login(user));
  return tokens.get(user.email);
}

module.exports = { login, getToken };
