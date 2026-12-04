const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE', 'InMemoryDatabase');

/**
 * Banco de dados em memória.
 * Os dados vivem apenas enquanto o processo estiver rodando: ao reiniciar a API,
 * tudo volta ao estado inicial definido no seed.
 */
const db = {
  users: [],
  products: [],
  purchases: [],
};

const sequences = {
  users: 0,
  products: 0,
  purchases: 0,
};

/**
 * Gera o próximo ID (auto-incremento) de uma tabela.
 */
function nextId(table) {
  if (!(table in sequences)) {
    throw new Error(`Tabela desconhecida: ${table}`);
  }
  sequences[table] += 1;
  return sequences[table];
}

/**
 * Limpa todas as tabelas e reinicia as sequências.
 */
function reset() {
  Object.keys(db).forEach((table) => {
    db[table].length = 0;
    sequences[table] = 0;
  });
  logger.info('Banco de dados em memória reiniciado');
}

function stats() {
  return Object.fromEntries(Object.entries(db).map(([table, rows]) => [table, rows.length]));
}

module.exports = { db, nextId, reset, stats };
