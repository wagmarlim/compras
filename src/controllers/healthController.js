const { Router } = require('express');
const healthService = require('../services/healthService');

const router = Router();

/**
 * GET /health
 * Indica se a API está no ar e saudável. Retorna 200 (UP) ou 503 (DOWN).
 */
router.get('/health', (req, res) => {
  const { healthy, result } = healthService.check();
  res.status(healthy ? 200 : 503).json(result);
});

module.exports = router;
