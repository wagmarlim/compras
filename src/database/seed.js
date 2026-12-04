const bcrypt = require('bcryptjs');
const config = require('../config');
const database = require('./inMemoryDatabase');
const User = require('../models/User');
const Product = require('../models/Product');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const logger = createLogger('DATABASE', 'Seed');

/**
 * Senha de todos os usuários de teste.
 */
const TEST_PASSWORD = 'senha123';

const users = [
  { name: 'Ana Silva', email: 'ana@compras.com' },
  { name: 'Bruno Souza', email: 'bruno@compras.com' },
  { name: 'Carla Lima', email: 'carla@compras.com' },
];

const products = [
  { name: 'Arroz Tipo 1 5kg', description: 'Arroz branco agulhinha, pacote de 5kg', price: 27.9, stock: 100 },
  { name: 'Feijão Carioca 1kg', description: 'Feijão carioca tipo 1, pacote de 1kg', price: 8.49, stock: 150 },
  { name: 'Café Torrado e Moído 500g', description: 'Café tradicional, embalagem a vácuo', price: 18.9, stock: 80 },
  { name: 'Leite Integral 1L', description: 'Leite UHT integral, caixa de 1 litro', price: 5.29, stock: 200 },
  { name: 'Azeite Extra Virgem 500ml', description: 'Azeite de oliva extra virgem, garrafa de vidro', price: 39.9, stock: 40 },
  { name: 'Sabão em Pó 1,6kg', description: 'Sabão em pó para roupas brancas e coloridas', price: 24.9, stock: 60 },
  { name: 'Papel Higiênico 12 rolos', description: 'Folha dupla, pacote com 12 rolos (sem estoque)', price: 21.5, stock: 0 },
];

/**
 * Compras de teste (userId e productId referenciam os registros acima, na ordem).
 */
const purchases = [
  { userId: 1, paymentMethod: 'PIX', items: [{ productId: 1, quantity: 2 }, { productId: 4, quantity: 6 }] },
  { userId: 1, paymentMethod: 'CREDIT_CARD', items: [{ productId: 3, quantity: 1 }] },
  { userId: 2, paymentMethod: 'BOLETO', items: [{ productId: 5, quantity: 1 }, { productId: 2, quantity: 3 }] },
];

function seed() {
  logger.info('Iniciando carga de dados de teste');
  database.reset();
  const { db, nextId } = database;

  const passwordHash = bcrypt.hashSync(TEST_PASSWORD, config.bcrypt.saltRounds);
  users.forEach((user) => {
    db.users.push(new User({ id: nextId('users'), ...user, passwordHash }));
  });

  products.forEach((product) => {
    db.products.push(new Product({ id: nextId('products'), ...product }));
  });

  purchases.forEach(({ userId, paymentMethod, items }) => {
    const snapshotItems = items.map(({ productId, quantity }) => {
      const product = db.products.find((p) => p.id === productId);
      return { productId, productName: product.name, unitPrice: product.price, quantity };
    });
    db.purchases.push(new Purchase({ id: nextId('purchases'), userId, paymentMethod, items: snapshotItems }));
  });

  logger.info('Carga de dados de teste concluída', database.stats());
}

module.exports = { seed, TEST_PASSWORD };
