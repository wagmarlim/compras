const { api } = require('../helpers/api');
const { expectContract } = require('../helpers/contract');
const { primaryUser, userByKey, describeUser } = require('../helpers/users');
const { login } = require('../fixtures/auth.json');

describe('Autenticação', () => {
  describe('POST /auth/login', () => {
    // Um caso por usuário de teste, com as credenciais do .env
    for (const { caseId, user: key } of login.byUser) {
      const user = userByKey(key);

      it(`${caseId} - 200: autentica ${describeUser(user)} conforme o JSON Schema`, async () => {
        const res = await api.post('/auth/login').send({ email: user.email, password: user.password });

        expectContract(res, 'POST /auth/login', 200);
      });
    }

    it(`CT09 - 400: rejeita login de ${describeUser(primaryUser)} sem o campo password conforme o JSON Schema`, async () => {
      const res = await api.post('/auth/login').send({ email: primaryUser.email });

      expectContract(res, 'POST /auth/login', 400);
    });

    it(`CT10 - 401: rejeita senha incorreta de ${describeUser(primaryUser)} conforme o JSON Schema`, async () => {
      const res = await api.post('/auth/login').send({
        email: primaryUser.email,
        password: login.wrongPassword,
      });

      expectContract(res, 'POST /auth/login', 401);
    });
  });
});
