const crypto = require('node:crypto');

const MIN_ADMIN_KEY_LENGTH = 32;
const MIN_JWT_SECRET_LENGTH = 32;

const safeEqual = (a, b) => {
  const digest = (value) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(digest(a), digest(b));
};

/** Lê o token assinado pelo backend (HS256, com a mesma JWT_SECRET). Devolve null se não for válido. */
const readToken = (token) => {
  const secret = process.env.JWT_SECRET || '';
  const [header, payload, signature, ...rest] = String(token || '').split('.');
  if (secret.length < MIN_JWT_SECRET_LENGTH || !header || !payload || !signature || rest.length > 0) return null;

  const expected = crypto.createHmac('sha256', secret).update(`${header}.${payload}`).digest('base64url');
  if (!safeEqual(signature, expected)) return null;

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof claims.exp !== 'number' || claims.exp <= Date.now() / 1000) return null;
    return typeof claims.uid === 'string' && claims.uid ? claims : null;
  } catch {
    return null;
  }
};

/** Exige um cliente com sessão iniciada e guarda o seu identificador em req.userId. */
const requireUser = (req, res, next) => {
  const [scheme, token] = String(req.headers.authorization || '').split(' ');
  const claims = scheme === 'Bearer' ? readToken(token) : null;
  if (!claims) return res.status(401).json({ error: 'Inicie sessão para continuar.' });
  req.userId = claims.uid;
  return next();
};

/** Exige a chave de administração no cabeçalho X-Admin-Key. Sem ADMIN_API_KEY definida, fica tudo fechado. */
const requireAdmin = (req, res, next) => {
  const key = process.env.ADMIN_API_KEY || '';
  const sent = req.headers['x-admin-key'];
  if (key.length < MIN_ADMIN_KEY_LENGTH || typeof sent !== 'string' || !safeEqual(sent, key)) {
    return res.status(403).json({ error: 'Acesso reservado à administração.' });
  }
  return next();
};

module.exports = { readToken, requireUser, requireAdmin };
