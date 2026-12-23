const authService = require('../services/authService');
const { route } = require('../utils/http');

exports.register = route(async (req, res) => {
  const { user, token } = await authService.register(req.body || {});
  res.status(201).json({ message: 'Conta criada com sucesso', user, token });
});

exports.login = route(async (req, res) => {
  const { token, user } = await authService.login(req.body || {});
  res.json({ message: 'Login bem-sucedido', token, user });
});

exports.profile = route(async (req, res) => {
  const { user, token } = await authService.update(req.user.uid, req.body || {});
  res.json({ message: 'Perfil atualizado com sucesso', user, token });
});

exports.me = (req, res) => {
  res.json({ user: authService.toPublicUser(req.user) });
};
