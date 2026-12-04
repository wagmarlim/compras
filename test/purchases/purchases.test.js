const { api, bearer } = require('../helpers/api');
const { expectContract } = require('../helpers/contract');
const { getToken } = require('../helpers/login');
const { users, primaryUser, userByKey, describeUser } = require('../helpers/users');
const purchases = require('../fixtures/purchases.json');

// Usuários sem compras no arquivo de dados: não geram caso de GET /purchases/{id} 200
const usersWithoutPurchases = users.filter((u) => u.purchaseIds.length === 0);
// Casos de GET /purchases em que a lista tem itens, ou seja, em que o schema dos itens é validado
const listCasesWithItems = purchases.listByUser
  .filter(({ user }) => userByKey(user).purchaseIds.length > 0)
  .map(({ caseId }) => caseId);

describe('Compras', () => {
  const tokens = {};

  // Preparação: um login por usuário de teste; os tokens são reaproveitados nos casos
  before(async () => {
    for (const user of users) tokens[user.key] = await getToken(user);
  });

  describe('POST /purchases', () => {
    // Escrita: só com o primeiro usuário da lista, para limitar os efeitos colaterais no banco
    it(`CT15 - 201: ${describeUser(primaryUser)} realiza uma compra válida conforme o JSON Schema`, async () => {
      const res = await api.post('/purchases').set(bearer(tokens[primaryUser.key])).send(purchases.valid);

      expectContract(res, 'POST /purchases', 201);
    });

    it('CT16 - 400: rejeita itens vazios e pagamento inválido conforme o JSON Schema', async () => {
      const res = await api.post('/purchases').set(bearer(tokens[primaryUser.key])).send(purchases.invalid);

      expectContract(res, 'POST /purchases', 400);
    });

    it('CT17 - 401: rejeita compra sem token conforme o JSON Schema', async () => {
      const res = await api.post('/purchases').send(purchases.valid);

      expectContract(res, 'POST /purchases', 401);
    });

    it('CT18 - 404: rejeita produto inexistente conforme o JSON Schema', async () => {
      const res = await api.post('/purchases').set(bearer(tokens[primaryUser.key])).send(purchases.nonexistentProduct);

      expectContract(res, 'POST /purchases', 404);
    });

    it('CT19 - 422: rejeita produto sem estoque conforme o JSON Schema', async () => {
      const res = await api.post('/purchases').set(bearer(tokens[primaryUser.key])).send(purchases.outOfStock);

      expectContract(res, 'POST /purchases', 422);
    });
  });

  describe('GET /purchases', () => {
    // Um caso por usuário de teste
    for (const { caseId, user: key } of purchases.listByUser) {
      const user = userByKey(key);
      const scenario = user.purchaseIds.length
        ? `lista as compras de ${describeUser(user)}`
        : `lista vazia de ${describeUser(user)}, que não tem compras (schema dos itens validado em ${listCasesWithItems.join(', ')})`;

      it(`${caseId} - 200: ${scenario} conforme o JSON Schema`, async () => {
        const res = await api.get('/purchases').set(bearer(tokens[user.key]));

        expectContract(res, 'GET /purchases', 200);
      });
    }

    it('CT23 - 401: rejeita token inválido conforme o JSON Schema', async () => {
      const res = await api.get('/purchases').set(bearer(purchases.invalidToken));

      expectContract(res, 'GET /purchases', 401);
    });
  });

  describe('GET /purchases/{id}', () => {
    // Um caso por usuário que tem compra própria no arquivo de dados
    purchases.getOwnByUser.forEach(({ caseId, user: key, purchaseId }, index) => {
      const user = userByKey(key);
      const semCaso = index === 0 && usersWithoutPurchases.length
        ? ` (${usersWithoutPurchases.map(describeUser).join(', ')} não tem compras: sem caso)`
        : '';

      it(`${caseId} - 200: ${describeUser(user)} detalha a própria compra ${purchaseId} conforme o JSON Schema${semCaso}`, async () => {
        const res = await api.get(`/purchases/${purchaseId}`).set(bearer(tokens[user.key]));

        expectContract(res, 'GET /purchases/{id}', 200);
      });
    });

    it('CT26 - 400: rejeita ID não numérico conforme o JSON Schema', async () => {
      const res = await api.get(`/purchases/${purchases.invalidId}`).set(bearer(tokens[primaryUser.key]));

      expectContract(res, 'GET /purchases/{id}', 400);
    });

    it('CT27 - 401: rejeita consulta sem token conforme o JSON Schema', async () => {
      const res = await api.get(`/purchases/${purchases.getOwnByUser[0].purchaseId}`);

      expectContract(res, 'GET /purchases/{id}', 401);
    });

    // Um caso por usuário tentando ler a compra de outro usuário: a API responde 404
    for (const { caseId, user: key, purchaseId, owner } of purchases.getOtherUserByUser) {
      const user = userByKey(key);

      it(`${caseId} - 404: ${describeUser(user)} não acessa a compra ${purchaseId} de ${userByKey(owner).name} conforme o JSON Schema`, async () => {
        const res = await api.get(`/purchases/${purchaseId}`).set(bearer(tokens[user.key]));

        expectContract(res, 'GET /purchases/{id}', 404);
      });
    }
  });
});
