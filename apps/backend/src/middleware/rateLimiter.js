/**
 * Limita os pedidos por endereço IP. Atrás de um proxy é preciso definir TRUST_PROXY (ver app.js):
 * o cabeçalho X-Forwarded-For é escrito por quem faz o pedido e não serve para identificar ninguém.
 */
const createRateLimiter = ({ windowMs = 60_000, max = 60 } = {}) => {
  const buckets = new Map();
  let lastCleanup = Date.now();

  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();

    // Ao fim de uma janela sem pedidos o saldo volta ao máximo: não é preciso guardar o endereço
    if (now - lastCleanup >= windowMs) {
      buckets.forEach((entry, ip) => {
        if (now - entry.last >= windowMs) buckets.delete(ip);
      });
      lastCleanup = now;
    }

    const bucket = buckets.get(key) || { tokens: max, last: now };
    bucket.tokens = Math.min(max, bucket.tokens + ((now - bucket.last) * max) / windowMs);
    bucket.last = now;
    buckets.set(key, bucket);

    if (bucket.tokens < 1) {
      res.set('Retry-After', String(Math.ceil(((1 - bucket.tokens) * windowMs) / max / 1000)));
      res.status(429).json({ error: 'Demasiados pedidos. Aguarde um pouco e tente novamente.' });
      return;
    }

    bucket.tokens -= 1;
    next();
  };
};

module.exports = { createRateLimiter };
