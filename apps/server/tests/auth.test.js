const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { readToken, requireUser, requireAdmin } = require('../src/auth');

const SECRET = 'segredo-de-teste-com-mais-de-32-letras';
const ADMIN = 'a'.repeat(32);
const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (claims, secret = SECRET) => {
  const data = `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(claims)}`;
  return `${data}.${crypto.createHmac('sha256', secret).update(data).digest('base64url')}`;
};
const later = () => Math.floor(Date.now() / 1000) + 60;

const run = (middleware, headers) => {
  const req = { headers };
  const result = { status: 200 };
  const res = { status: (code) => ((result.status = code), res), json: () => res };
  middleware(req, res, () => (result.passed = true));
  return { ...result, userId: req.userId };
};

test.beforeEach(() => {
  process.env.JWT_SECRET = SECRET;
  process.env.ADMIN_API_KEY = ADMIN;
});

test('aceita só tokens assinados, dentro do prazo e com identificador', () => {
  assert.equal(readToken(sign({ uid: 'ana', exp: later() })).uid, 'ana');
  assert.equal(readToken(sign({ uid: 'ana', exp: later() }, 'fallback_super_secret_key')), null);
  assert.equal(readToken(sign({ uid: 'ana', exp: 1 })), null);
  assert.equal(readToken(sign({ uid: 'ana' })), null);
  assert.equal(readToken(sign({ id: 1, exp: later() })), null);
  const [header, , signature] = sign({ uid: 'ana', exp: later() }).split('.');
  assert.equal(readToken(`${header}.${encode({ uid: 'rui', exp: later() })}.${signature}`), null);
  process.env.JWT_SECRET = 'curta';
  assert.equal(readToken(sign({ uid: 'ana', exp: later() }, 'curta')), null);
  delete process.env.JWT_SECRET;
  assert.equal(readToken(sign({ uid: 'ana', exp: later() }, '')), null);
});

test('as rotas de cliente exigem sessão', () => {
  const ok = run(requireUser, { authorization: `Bearer ${sign({ uid: 'ana', exp: later() })}` });
  assert.deepEqual([ok.passed, ok.userId], [true, 'ana']);
  assert.equal(run(requireUser, {}).status, 401);
  assert.equal(run(requireUser, { authorization: 'Bearer x' }).status, 401);
});

test('a administração exige a chave e fica fechada sem ela configurada', () => {
  assert.equal(run(requireAdmin, { 'x-admin-key': ADMIN }).passed, true);
  assert.equal(run(requireAdmin, {}).status, 403);
  assert.equal(run(requireAdmin, { 'x-admin-key': 'errada' }).status, 403);
  process.env.ADMIN_API_KEY = 'curta';
  assert.equal(run(requireAdmin, { 'x-admin-key': 'curta' }).status, 403);
  delete process.env.ADMIN_API_KEY;
  assert.equal(run(requireAdmin, { 'x-admin-key': '' }).status, 403);
});
