const { AsyncLocalStorage } = require('async_hooks');

/**
 * Guarda dados da requisição atual (ex.: requestId, userId) de forma que
 * qualquer camada consiga acessá-los sem precisar repassá-los por parâmetro.
 * O logger usa isso para correlacionar todos os logs de uma mesma requisição.
 */
const storage = new AsyncLocalStorage();

function run(context, callback) {
  return storage.run(context, callback);
}

function get() {
  return storage.getStore() || {};
}

function set(key, value) {
  const store = storage.getStore();
  if (store) store[key] = value;
}

module.exports = { run, get, set };
