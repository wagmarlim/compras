const { Router } = require('express');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const logger = createLogger('CONTROLLER', 'AuthController');
const router = Router();

/**
 * POST /auth/register
 * Cadastro de usuário.
 */
router.post('/auth/register', async (req, res) => {
  logger.info('Requisição de cadastro recebida', { body: req.body });
  const user = await authService.register(req.body);
  logger.info('Respondendo cadastro com 201', { userId: user.id });
  res.status(201).json(user);
});

/**
 * POST /auth/login
 * Login de usuário. Retorna o token JWT.
 */
router.post('/auth/login', async (req, res) => {
  logger.info('Requisição de login recebida', { email: req.body?.email });
  const result = await authService.login(req.body);
  logger.info('Respondendo login com 200', { userId: result.user.id });
  res.status(200).json(result);
});

module.exports = router;
