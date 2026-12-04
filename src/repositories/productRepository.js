const { db } = require('../database/inMemoryDatabase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'ProductRepository');

function findAll() {
  logger.debug('Listando todos os produtos');
  const products = [...db.products];
  logger.debug('Produtos listados', { count: products.length });
  return products;
}

function findById(id) {
  logger.debug('Buscando produto por ID', { id });
  const product = db.products.find((p) => p.id === id) || null;
  logger.debug(product ? 'Produto encontrado' : 'Produto não encontrado', { id });
  return product;
}

function findByIds(ids) {
  logger.debug('Buscando produtos por lista de IDs', { ids });
  return db.products.filter((p) => ids.includes(p.id));
}

function updateStock(id, newStock) {
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    logger.error('Tentativa de atualizar estoque de produto inexistente', { id });
    return null;
  }
  const previousStock = product.stock;
  product.stock = newStock;
  logger.info('Estoque atualizado', { id, previousStock, newStock });
  return product;
}

module.exports = { findAll, findById, findByIds, updateStock };
