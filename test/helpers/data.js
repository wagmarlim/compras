/**
 * Geração de dados únicos, para os testes poderem rodar várias vezes sem conflito
 * (ex.: cadastro de usuário com e-mail que ainda não existe).
 */
function uniqueEmail(prefix, domain = 'compras.com') {
  const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  return `${prefix}.${suffix}@${domain}`;
}

module.exports = { uniqueEmail };
