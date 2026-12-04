/**
 * App em processo: monta a API com createApp() (src/app.js) dentro do Mocha, sem abrir
 * porta nem tocar na instância que está no ar. Serve para cenários que não podem ser
 * provocados pela URL, como simular a falha de uma dependência.
 */
require('./env');
const request = require('supertest');
const createApp = require('../../src/app');

/** Cliente Supertest ligado a uma instância nova do app, em memória. */
const inProcessApi = () => request(createApp());

/**
 * Executa fn com uma função de um módulo substituída e restaura a original no final,
 * mesmo se fn falhar. Ex.: withStub(database, 'stats', () => { throw err }, fn)
 */
async function withStub(target, method, replacement, fn) {
  const original = target[method];
  target[method] = replacement;
  try {
    return await fn();
  } finally {
    target[method] = original;
  }
}

/**
 * Executa fn sem imprimir no console os logs do app em processo (ex.: os erros
 * esperados de uma falha simulada), para não poluir a saída dos testes.
 */
async function withSilencedConsole(fn) {
  const original = { log: console.log, warn: console.warn, error: console.error };
  console.log = () => {};
  console.warn = () => {};
  console.error = () => {};
  try {
    return await fn();
  } finally {
    Object.assign(console, original);
  }
}

module.exports = { inProcessApi, withStub, withSilencedConsole };
