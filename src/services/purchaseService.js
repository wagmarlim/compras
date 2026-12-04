const Purchase = require('../models/Purchase');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'PurchaseService');

/**
 * Realiza uma compra para o usuário autenticado.
 *
 * Fluxo:
 *  1. Valida o corpo da requisição.
 *  2. Agrupa itens repetidos.
 *  3. Confere se todos os produtos existem.
 *  4. Confere se há estoque para todos os itens (tudo ou nada).
 *  5. Baixa o estoque e registra a compra com o preço vigente de cada produto.
 */
function createPurchase(userId, { items, paymentMethod } = {}) {
  logger.info('Iniciando realização de compra', { userId, items, paymentMethod });

  const errors = Purchase.validateCreation({ items, paymentMethod });
  if (errors.length) {
    logger.warn('Compra rejeitada: dados inválidos', { userId, errors });
    throw AppError.badRequest('Dados da compra inválidos', errors);
  }

  const mergedItems = Purchase.mergeItems(items);
  if (mergedItems.length !== items.length) {
    logger.debug('Itens repetidos foram agrupados', { before: items.length, after: mergedItems.length });
  }

  const productIds = mergedItems.map((item) => item.productId);
  const products = productRepository.findByIds(productIds);
  const productsById = new Map(products.map((p) => [p.id, p]));

  const missingIds = productIds.filter((id) => !productsById.has(id));
  if (missingIds.length) {
    logger.warn('Compra rejeitada: produtos inexistentes', { userId, missingIds });
    throw AppError.notFound('Um ou mais produtos não foram encontrados', { missingProductIds: missingIds });
  }

  const outOfStock = mergedItems
    .filter(({ productId, quantity }) => !productsById.get(productId).hasStock(quantity))
    .map(({ productId, quantity }) => ({
      productId,
      productName: productsById.get(productId).name,
      requested: quantity,
      available: productsById.get(productId).stock,
    }));

  if (outOfStock.length) {
    logger.warn('Compra rejeitada: estoque insuficiente', { userId, outOfStock });
    throw AppError.unprocessable('Estoque insuficiente para um ou mais produtos', { outOfStock });
  }

  const purchaseItems = mergedItems.map(({ productId, quantity }) => {
    const product = productsById.get(productId);
    productRepository.updateStock(productId, product.stock - quantity);
    return { productId, productName: product.name, unitPrice: product.price, quantity };
  });

  const purchase = purchaseRepository.create({ userId, items: purchaseItems, paymentMethod });

  logger.info('Compra realizada com sucesso', {
    purchaseId: purchase.id,
    userId,
    total: purchase.total,
    itemCount: purchase.items.length,
  });
  return purchase;
}

function listUserPurchases(userId) {
  logger.info('Listando compras do usuário', { userId });
  return purchaseRepository.findByUserId(userId);
}

function getUserPurchase(userId, purchaseId) {
  logger.info('Consultando compra', { userId, purchaseId });
  const purchase = purchaseRepository.findById(purchaseId);

  // Compras de outros usuários são tratadas como inexistentes para não vazar informação.
  if (!purchase || purchase.userId !== userId) {
    logger.warn('Compra não encontrada para o usuário', {
      userId,
      purchaseId,
      reason: purchase ? 'pertence a outro usuário' : 'inexistente',
    });
    throw AppError.notFound(`Compra ${purchaseId} não encontrada`);
  }

  return purchase;
}

module.exports = { createPurchase, listUserPurchases, getUserPurchase };
