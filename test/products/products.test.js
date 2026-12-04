const { api } = require('../helpers/api');
const { expectContract } = require('../helpers/contract');
const products = require('../fixtures/products.json');

describe('Produtos', () => {
  describe('GET /products', () => {
    it('CT11 - 200: lista os produtos conforme o JSON Schema', async () => {
      const res = await api.get('/products');

      expectContract(res, 'GET /products', 200);
    });
  });

  describe('GET /products/{id}', () => {
    it('CT12 - 200: detalha um produto existente conforme o JSON Schema', async () => {
      const res = await api.get(`/products/${products.existingId}`);

      expectContract(res, 'GET /products/{id}', 200);
    });

    it('CT13 - 400: rejeita ID não numérico conforme o JSON Schema', async () => {
      const res = await api.get(`/products/${products.invalidId}`);

      expectContract(res, 'GET /products/{id}', 400);
    });

    it('CT14 - 404: informa produto inexistente conforme o JSON Schema', async () => {
      const res = await api.get(`/products/${products.nonexistentId}`);

      expectContract(res, 'GET /products/{id}', 404);
    });
  });
});
