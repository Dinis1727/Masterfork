/** Erro com uma mensagem que pode ser mostrada a quem fez o pedido. */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Envia os erros de uma rota assíncrona para o tratamento de erros da aplicação. */
const route = (handler) => async (req, res, next) => {
  try {
    await handler(req, res);
  } catch (error) {
    next(error);
  }
};

module.exports = { HttpError, route };
