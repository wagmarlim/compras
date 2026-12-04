/**
 * Cliente HTTP dos testes: requisições reais para a API no ar, na URL do .env.
 * Uso: api.get('/products'), api.post('/auth/login').send({...})
 */
const request = require('supertest');
const { baseUrl } = require('./env');

const api = request(baseUrl);

/** Header de autenticação no formato esperado pela API. */
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { api, bearer };
