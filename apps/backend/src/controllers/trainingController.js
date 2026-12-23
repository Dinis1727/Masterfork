const trainingService = require('../services/trainingService');
const { HttpError, route } = require('../utils/http');

exports.list = route(async (req, res) => {
  res.json(await trainingService.list(req.headers['x-admin-key']));
});

exports.register = route(async (req, res) => {
  const { errors, payload } = trainingService.validate(req.body || {});
  if (errors.length > 0) throw new HttpError(400, errors.join(' '));

  res.status(201).json(await trainingService.register(payload));
});
