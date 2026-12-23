const ordersService = require('../services/ordersService');
const { HttpError, route } = require('../utils/http');

exports.list = route(async (req, res) => {
  res.json(await ordersService.listOrders(req.headers.authorization));
});

exports.create = route(async (req, res) => {
  const { errors, payload } = ordersService.validateOrderPayload(req.body || {});
  if (errors.length > 0) throw new HttpError(400, errors.join(' '));

  res.status(201).json(await ordersService.createOrder(payload, req.headers.authorization));
});
