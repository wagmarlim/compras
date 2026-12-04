const AppError = require('./AppError');

/**
 * Converte um parâmetro de rota em ID inteiro positivo ou lança 400.
 */
function parseId(value, name = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw AppError.badRequest(`O parâmetro "${name}" deve ser um inteiro positivo`);
  }
  return id;
}

module.exports = parseId;
