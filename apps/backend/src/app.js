const express = require('express');
const authRouter = require('./routes/auth');
const ordersRouter = require('./routes/orders');
const trainingRouter = require('./routes/training');
const ordersService = require('./services/ordersService');
const { HttpError, route } = require('./utils/http');

const setHeaders = (req, res, next) => {
  res.set({
    // A sessão vai no cabeçalho Authorization, nunca em cookies: outro site não a consegue usar
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'X-Content-Type-Options': 'nosniff',
  });
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
};

/**
 * TRUST_PROXY: número de proxies à frente deste serviço, ou os endereços deles separados por vírgulas.
 * Sem proxy fica por definir, e o X-Forwarded-For é ignorado.
 */
const readTrustProxy = (value = '') => {
  const setting = value.trim();
  if (!setting) return false;
  return /^\d+$/.test(setting) ? Number(setting) : setting;
};

// As rotas /admin existem para ferramentas. Quem valida o cabeçalho X-Admin-Key é o serviço de dados.
const adminProxy = (pathname) =>
  route(async (req, res) => {
    res.json(await ordersService.callUpstream('GET', pathname, null, null, req.headers['x-admin-key']));
  });

const createApp = () => {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', readTrustProxy(process.env.TRUST_PROXY));
  app.use(setHeaders);
  app.use(express.json({ limit: '100kb' }));

  app.use('/auth', authRouter);
  app.use('/orders', ordersRouter);
  app.use('/training', trainingRouter);

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/admin/orders', adminProxy('/admin/orders'));
  app.get('/admin/training', adminProxy('/admin/training'));

  app.use((req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, _next) => {
    if (err instanceof HttpError) {
      res.status(err.status).json({ error: err.message });
      return;
    }
    // Erros do próprio Express ao ler o pedido (JSON inválido, corpo demasiado grande)
    if (err.status >= 400 && err.status < 500) {
      res.status(err.status).json({ error: 'Pedido inválido.' });
      return;
    }
    console.error('Erro inesperado:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  });

  return app;
};

const startServer = (port = Number.parseInt(process.env.PORT || '3001', 10)) => {
  const app = createApp();
  const server = app.listen(port, () => {
    console.info(`Masterfork API a correr em http://localhost:${port}`);
  });
  return server;
};

module.exports = { createApp, startServer };
