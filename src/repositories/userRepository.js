const { db, nextId } = require('../database/inMemoryDatabase');
const User = require('../models/User');
const { createLogger } = require('../utils/logger');

const logger = createLogger('REPOSITORY', 'UserRepository');

function findById(id) {
  logger.debug('Buscando usuário por ID', { id });
  const user = db.users.find((u) => u.id === id) || null;
  logger.debug(user ? 'Usuário encontrado' : 'Usuário não encontrado', { id });
  return user;
}

function findByEmail(email) {
  logger.debug('Buscando usuário por e-mail', { email });
  const user = db.users.find((u) => u.email === email) || null;
  logger.debug(user ? 'Usuário encontrado' : 'Usuário não encontrado', { email });
  return user;
}

function create({ name, email, passwordHash }) {
  const user = new User({ id: nextId('users'), name, email, passwordHash });
  db.users.push(user);
  logger.info('Usuário persistido', { id: user.id, email: user.email });
  return user;
}

module.exports = { findById, findByEmail, create };
