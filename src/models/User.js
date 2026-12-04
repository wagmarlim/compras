const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL', 'User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 6;

/**
 * Entidade Usuário.
 */
class User {
  constructor({ id, name, email, passwordHash, createdAt }) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.passwordHash = passwordHash;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /**
   * Valida os dados de cadastro. Retorna uma lista de erros (vazia se válido).
   */
  static validateRegistration({ name, email, password } = {}) {
    const errors = [];

    if (typeof name !== 'string' || name.trim().length < 2) {
      errors.push('O campo "name" é obrigatório e deve ter ao menos 2 caracteres.');
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      errors.push('O campo "email" é obrigatório e deve ser um e-mail válido.');
    }
    if (typeof password !== 'string' || password.length < PASSWORD_MIN_LENGTH) {
      errors.push(`O campo "password" é obrigatório e deve ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`);
    }

    if (errors.length) logger.debug('Validação de cadastro falhou', { errors });
    return errors;
  }

  /**
   * Valida os dados de login. Retorna uma lista de erros (vazia se válido).
   */
  static validateLogin({ email, password } = {}) {
    const errors = [];

    if (typeof email !== 'string' || !email.trim()) {
      errors.push('O campo "email" é obrigatório.');
    }
    if (typeof password !== 'string' || !password) {
      errors.push('O campo "password" é obrigatório.');
    }

    if (errors.length) logger.debug('Validação de login falhou', { errors });
    return errors;
  }

  static normalizeEmail(email) {
    return String(email).trim().toLowerCase();
  }

  /**
   * Representação pública do usuário (nunca expõe o hash da senha).
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      createdAt: this.createdAt,
    };
  }
}

module.exports = User;
