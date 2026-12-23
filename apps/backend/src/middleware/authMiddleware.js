const jwtUtils = require('../utils/jwt');
const authService = require('../services/authService');

// Middleware para proteger rotas privadas
exports.authenticate = (req, res, next) => {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Token de autenticação não fornecido.' });
  }

  // A conta tem de existir ainda: o token sozinho não chega
  const claims = jwtUtils.verifyToken(token);
  const user = claims && authService.findByUid(claims.uid);
  if (!user) {
    return res.status(403).json({ error: 'Token inválido ou expirado.' });
  }

  req.user = user;
  return next();
};
