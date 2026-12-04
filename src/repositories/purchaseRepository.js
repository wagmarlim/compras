const { db, nextId } = require('../database/inMemoryDatabase');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'PurchaseRepository');

function findByUserId(userId) {
  logger.debug('Listando compras do usuário', { userId });
  const purchases = db.purchases.filter((p) => p.userId === userId);
  logger.debug('Compras listadas', { userId, count: purchases.length });
  return purchases;
}

function findById(id) {
  logger.debug('Buscando compra por ID', { id });
  const purchase = db.purchases.find((p) => p.id === id) || null;
  logger.debug(purchase ? 'Compra encontrada' : 'Compra não encontrada', { id });
  return purchase;
}

function create({ userId, items, paymentMethod }) {
  const purchase = new Purchase({ id: nextId('purchases'), userId, items, paymentMethod });
  db.purchases.push(purchase);
  logger.info('Compra persistida', { id: purchase.id, userId, total: purchase.total });
  return purchase;
}

module.exports = { findByUserId, findById, create };
