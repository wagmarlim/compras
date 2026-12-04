const { api } = require('../helpers/api');
const { expectContract } = require('../helpers/contract');
const { uniqueEmail } = require('../helpers/data');
const { newUserPassword } = require('../helpers/env');
const { primaryUser } = require('../helpers/users');
const { register } = require('../fixtures/auth.json');

describe('Autenticação', () => {
  describe('POST /auth/register', () => {
    it('CT03 - 201: cadastra um usuário novo conforme o JSON Schema', async () => {
      const res = await api.post('/auth/register').send({
        name: register.valid.name,
        email: uniqueEmail(register.valid.emailPrefix),
        password: newUserPassword,
      });

      expectContract(res, 'POST /auth/register', 201);
    });

    it('CT04 - 400: rejeita e-mail inválido e senha curta conforme o JSON Schema', async () => {
      const res = await api.post('/auth/register').send(register.invalid);

      expectContract(res, 'POST /auth/register', 400);
    });

    it(`CT05 - 409: rejeita e-mail já cadastrado (${primaryUser.email}) conforme o JSON Schema`, async () => {
      const res = await api.post('/auth/register').send({
        name: register.duplicate.name,
        email: primaryUser.email,
        password: newUserPassword,
      });

      expectContract(res, 'POST /auth/register', 409);
    });
  });
});
