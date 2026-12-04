/**
 * Erro de negócio/aplicação com status HTTP associado.
 * Lançado pelas camadas internas e tratado pelo middleware de erros.
 */
class AppError extends Error {
  constructor(message, statusCode = 400, details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(message, 400, details);
  }

  static unauthorized(message = 'Não autorizado') {
    return new AppError(message, 401);
  }

  static forbidden(message = 'Acesso negado') {
    return new AppError(message, 403);
  }

  static notFound(message = 'Recurso não encontrado', details) {
    return new AppError(message, 404, details);
  }

  static conflict(message, details) {
    return new AppError(message, 409, details);
  }

  static unprocessable(message, details) {
    return new AppError(message, 422, details);
  }
}

module.exports = AppError;
