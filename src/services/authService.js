const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const userRepository = require('../repositories/userRepository');
const AppError = require('../utils/AppError');
const { createLogger } = require('../utils/logger');

const logger = createLogger('SERVICE', 'AuthService');

/**
 * Cadastra um novo usuário.
 */
async function register({ name, email, password } = {}) {
  logger.info('Iniciando cadastro de usuário', { email });

  const errors = User.validateRegistration({ name, email, password });
  if (errors.length) {
    logger.warn('Cadastro rejeitado: dados inválidos', { email, errors });
    throw AppError.badRequest('Dados de cadastro inválidos', errors);
  }

  const normalizedEmail = User.normalizeEmail(email);
  if (userRepository.findByEmail(normalizedEmail)) {
    logger.warn('Cadastro rejeitado: e-mail já cadastrado', { email: normalizedEmail });
    throw AppError.conflict('Já existe um usuário cadastrado com este e-mail');
  }

  const passwordHash = await bcrypt.hash(password, config.bcrypt.saltRounds);
  const user = userRepository.create({ name: name.trim(), email: normalizedEmail, passwordHash });

  logger.info('Usuário cadastrado com sucesso', { userId: user.id, email: user.email });
  return user;
}

/**
 * Autentica o usuário e devolve um token JWT.
 */
async function login({ email, password } = {}) {
  logger.info('Tentativa de login', { email });

  const errors = User.validateLogin({ email, password });
  if (errors.length) {
    logger.warn('Login rejeitado: dados inválidos', { email, errors });
    throw AppError.badRequest('Dados de login inválidos', errors);
  }

  const user = userRepository.findByEmail(User.normalizeEmail(email));
  // Mesma mensagem para usuário inexistente ou senha errada, para não revelar quais e-mails existem.
  const invalidCredentials = AppError.unauthorized('E-mail ou senha inválidos');

  if (!user) {
    logger.warn('Login rejeitado: usuário não encontrado', { email });
    throw invalidCredentials;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    logger.warn('Login rejeitado: senha incorreta', { userId: user.id });
    throw invalidCredentials;
  }

  const token = jwt.sign({ sub: String(user.id), email: user.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });

  logger.info('Login realizado com sucesso', { userId: user.id });
  return { token, tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user };
}

/**
 * Valida um token JWT e retorna o usuário correspondente.
 */
function authenticate(token) {
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.secret);
  } catch (err) {
    const reason = err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido';
    logger.warn(`Autenticação falhou: ${reason}`, { error: err.message });
    throw AppError.unauthorized(reason);
  }

  const user = userRepository.findById(Number(payload.sub));
  if (!user) {
    logger.warn('Autenticação falhou: usuário do token não existe mais', { sub: payload.sub });
    throw AppError.unauthorized('Usuário do token não encontrado');
  }

  logger.debug('Token validado', { userId: user.id });
  return user;
}

module.exports = { register, login, authenticate };
