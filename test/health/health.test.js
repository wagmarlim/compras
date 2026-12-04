const { api } = require('../helpers/api');
const { expectContract } = require('../helpers/contract');
const { inProcessApi, withStub, withSilencedConsole } = require('../helpers/inProcessApp');
const database = require('../../src/database/inMemoryDatabase');
const health = require('../fixtures/health.json');

describe('Health', () => {
  describe('GET /health', () => {
    it('CT01 - 200: retorna a saúde da API conforme o JSON Schema', async () => {
      const res = await api.get('/health');

      expectContract(res, 'GET /health', 200);
    });

    // O 503 só acontece quando o banco falha (database.stats() lança erro), o que não dá
    // para provocar pela URL. O teste monta o app em processo com createApp(), simula a
    // falha do banco e restaura a função original no final. A API no ar não é tocada.
    it('CT02 - 503: retorna a saúde da API com o banco em falha (simulada em processo) conforme o JSON Schema', async () => {
      const failingStats = () => {
        throw new Error(health.simulatedDatabaseFailure);
      };

      const res = await withStub(database, 'stats', failingStats, () =>
        withSilencedConsole(() => inProcessApi().get('/health')));

      expectContract(res, 'GET /health', 503);
    });
  });
});
