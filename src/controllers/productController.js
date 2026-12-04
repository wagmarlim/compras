const { Router } = require('express');
const productService = require('../services/productService');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'ProductController');
const router = Router();

/**
 * GET /products
 * Lista todos os produtos do catálogo (público).
 */
router.get('/products', (req, res) => {
  logger.info('Requisição de listagem de produtos recebida');
  const products = productService.listProducts();
  res.status(200).json(products);
});

/**
 * GET /products/:id
 * Detalha um produto (público).
 */
router.get('/products/:id', (req, res) => {
  logger.info('Requisição de detalhe de produto recebida', { id: req.params.id });
  const product = productService.getProductById(parseId(req.params.id));
  res.status(200).json(product);
});

module.exports = router;
