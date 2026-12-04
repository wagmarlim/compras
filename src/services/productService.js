const productRepository = require('../repositories/productRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'ProductService');

function listProducts() {
  logger.info('Listando produtos');
  const products = productRepository.findAll();
  logger.info('Produtos retornados', { count: products.length });
  return products;
}

function getProductById(id) {
  logger.info('Consultando produto', { id });
  const product = productRepository.findById(id);
  if (!product) {
    logger.warn('Produto não encontrado', { id });
    throw AppError.notFound(`Produto ${id} não encontrado`);
  }
  return product;
}

module.exports = { listProducts, getProductById };
