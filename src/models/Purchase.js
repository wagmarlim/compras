const { createLogger } = require('../utils/logger');

const logger = createLogger('MODEL', 'Purchase');

const PAYMENT_METHODS = Object.freeze(['PIX', 'CREDIT_CARD', 'DEBIT_CARD', 'BOLETO']);
const STATUS = Object.freeze({ CONFIRMED: 'CONFIRMED' });

/**
 * Arredonda um valor monetário para 2 casas decimais.
 */
function roundMoney(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Entidade Compra: uma lista de produtos com suas quantidades, paga pelo usuário.
 *
 * Cada item guarda uma "foto" do produto no momento da compra (nome e preço unitário),
 * para que alterações futuras no catálogo não mudem o histórico.
 */
class Purchase {
  constructor({ id, userId, items, paymentMethod, status, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      subtotal: roundMoney(item.unitPrice * item.quantity),
    }));
    this.total = roundMoney(this.items.reduce((sum, item) => sum + item.subtotal, 0));
    this.paymentMethod = paymentMethod;
    this.status = status || STATUS.CONFIRMED;
    this.createdAt = createdAt || new Date().toISOString();
  }

  /**
   * Valida o corpo de uma nova compra. Retorna uma lista de erros (vazia se válido).
   */
  static validateCreation({ items, paymentMethod } = {}) {
    const errors = [];

    if (!Array.isArray(items) || items.length === 0) {
      errors.push('O campo "items" é obrigatório e deve ser uma lista com ao menos um item.');
    } else {
      items.forEach((item, index) => {
        if (!item || typeof item !== 'object') {
          errors.push(`items[${index}] deve ser um objeto com "productId" e "quantity".`);
          return;
        }
        if (!Number.isInteger(item.productId) || item.productId <= 0) {
          errors.push(`items[${index}].productId deve ser um inteiro positivo.`);
        }
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
          errors.push(`items[${index}].quantity deve ser um inteiro positivo.`);
        }
      });
    }

    if (!PAYMENT_METHODS.includes(paymentMethod)) {
      errors.push(`O campo "paymentMethod" é obrigatório e deve ser um de: ${PAYMENT_METHODS.join(', ')}.`);
    }

    if (errors.length) logger.debug('Validação de compra falhou', { errors });
    return errors;
  }

  /**
   * Agrupa itens repetidos (mesmo productId) somando as quantidades.
   */
  static mergeItems(items) {
    const merged = new Map();
    for (const { productId, quantity } of items) {
      merged.set(productId, (merged.get(productId) || 0) + quantity);
    }
    return [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }));
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      items: this.items,
      total: this.total,
      paymentMethod: this.paymentMethod,
      status: this.status,
      createdAt: this.createdAt,
    };
  }
}

Purchase.PAYMENT_METHODS = PAYMENT_METHODS;
Purchase.STATUS = STATUS;

module.exports = Purchase;
