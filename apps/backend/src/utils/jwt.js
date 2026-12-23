const crypto = require('node:crypto');

const { JWT_SECRET } = process.env;
const MIN_SECRET_LENGTH = 32;

if (!JWT_SECRET || JWT_SECRET.length < MIN_SECRET_LENGTH) {
  throw new Error(
    `JWT_SECRET não está definida ou tem menos de ${MIN_SECRET_LENGTH} caracteres. Defina-a em apps/backend/.env, igual à de apps/server/.env.`,
  );
}

const ACCESS_TOKEN_SECONDS = 60 * 60; // 1 hora

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (data) => crypto.createHmac('sha256', JWT_SECRET).update(data).digest();

/** O token leva só o identificador do cliente: qualquer pessoa consegue ler o que vai lá dentro. */
exports.generateAccessToken = (user) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const data = [
    encode({ alg: 'HS256', typ: 'JWT' }),
    encode({ uid: user.uid, iat: issuedAt, exp: issuedAt + ACCESS_TOKEN_SECONDS }),
  ].join('.');
  return `${data}.${sign(data).toString('base64url')}`;
};

/** Devolve o conteúdo do token, ou null se a assinatura, o prazo ou o identificador não servirem. */
exports.verifyToken = (token) => {
  const segments = String(token || '').split('.');
  if (segments.length !== 3) return null;

  const [header, payload, signature] = segments;
  const sent = Buffer.from(signature, 'base64url');
  const expected = sign(`${header}.${payload}`);
  if (sent.length !== expected.length || !crypto.timingSafeEqual(sent, expected)) return null;

  try {
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (typeof claims.exp !== 'number' || claims.exp <= Date.now() / 1000) return null;
    return typeof claims.uid === 'string' && claims.uid ? claims : null;
  } catch {
    return null;
  }
};
