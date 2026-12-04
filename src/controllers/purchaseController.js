const { Router } = require('express');
const authenticate = require('../middlewares/authMiddleware');
const purchaseService = require('../services/purchaseService');
const parseId = require('../utils/parseId');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'PurchaseController');
const router = Router();

/**
 * POST /purchases
 * Realiza uma compra para o usuário autenticado.
 */
router.post('/purchases', authenticate, (req, res) => {
  logger.info('Requisição de realização de compra recebida', { body: req.body });
  const purchase = purchaseService.createPurchase(req.user.id, req.body);
  logger.info('Respondendo compra com 201', { purchaseId: purchase.id });
  res.status(201).json(purchase);
});

/**
 * GET /purchases
 * Lista as compras do usuário autenticado.
 */
router.get('/purchases', authenticate, (req, res) => {
  logger.info('Requisição de listagem de compras recebida');
  const purchases = purchaseService.listUserPurchases(req.user.id);
  res.status(200).json(purchases);
});

/**
 * GET /purchases/:id
 * Detalha uma compra do usuário autenticado.
 */
router.get('/purchases/:id', authenticate, (req, res) => {
  logger.info('Requisição de detalhe de compra recebida', { id: req.params.id });
  const purchase = purchaseService.getUserPurchase(req.user.id, parseId(req.params.id));
  res.status(200).json(purchase);
});

module.exports = router;
