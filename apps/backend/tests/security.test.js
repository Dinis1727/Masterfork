const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'masterfork-seguranca-'));
const usersFile = path.join(dataDir, 'users.json');
process.env.MASTERFORK_DATA_DIR = dataDir;
process.env.JWT_SECRET = 'segredo-de-teste-com-mais-de-32-letras';
test.after(() => fs.rmSync(dataDir, { recursive: true, force: true }));

const ana = { name: 'Ana', email: 'ana@exemplo.test', phone: '912345678', password: 'palavra-passe-1' };

/** Arranca a aplicação de novo, com o ficheiro de contas indicado. */
const start = (users) => {
  fs.rmSync(usersFile, { force: true });
  if (users !== undefined) fs.writeFileSync(usersFile, users);
  Object.keys(require.cache)
    .filter((file) => file.startsWith(path.join(__dirname, '../src')))
    .forEach((file) => delete require.cache[file]);
  return require('../src/app').createApp();
};
const bearer = (response) => ({ Authorization: `Bearer ${response.body.token}` });

test('o login trava tentativas seguidas, mesmo com o IP falsificado', async () => {
  const app = start();
  await request(app).post('/auth/register').send(ana).expect(201);
  const status = [];
  for (let i = 0; i < 12; i += 1) {
    const response = await request(app)
      .post('/auth/login')
      .set('X-Forwarded-For', `10.0.0.${i}`)
      .send({ email: ana.email, password: `errada-${i}` });
    status.push(response.status);
  }
  assert.deepEqual(status.slice(0, 10), Array(10).fill(401));
  assert.deepEqual(status.slice(10), [429, 429]);
});

test('com TRUST_PROXY, cada cliente atrás do proxy tem o seu limite', async () => {
  process.env.TRUST_PROXY = '1';
  try {
    const app = start();
    const attempt = (ip) =>
      request(app).post('/auth/login').set('X-Forwarded-For', ip).send({ email: ana.email, password: 'x' });
    for (let i = 0; i < 10; i += 1) await attempt('10.0.0.1').expect(401);
    await attempt('10.0.0.1').expect(429);
    await attempt('10.0.0.2').expect(401);
    // O que o cliente escrever antes do endereço posto pelo proxy não conta
    await attempt('9.9.9.9, 10.0.0.1').expect(429);
  } finally {
    delete process.env.TRUST_PROXY;
  }
});

test('o login não diz se o email tem conta', async () => {
  const app = start();
  await request(app).post('/auth/register').send(ana).expect(201);
  const wrong = await request(app).post('/auth/login').send({ email: ana.email, password: 'errada' });
  const missing = await request(app).post('/auth/login').send({ email: 'x@exemplo.test', password: 'errada' });
  assert.deepEqual([missing.status, missing.body], [wrong.status, wrong.body]);
});

test('mudar o email exige a palavra-passe atual', async () => {
  const app = start();
  const session = bearer(await request(app).post('/auth/register').send(ana).expect(201));
  const change = (body) => request(app).put('/auth/profile').set(session).send(body);
  await change({ email: 'outro@exemplo.test' }).expect(400);
  await change({ email: 'outro@exemplo.test', currentPassword: 'errada' }).expect(400);
  await change({ name: 'Ana Maria' }).expect(200);
  const changed = await change({ email: 'outro@exemplo.test', currentPassword: ana.password }).expect(200);
  assert.deepEqual([changed.body.user.name, changed.body.user.email], ['Ana Maria', 'outro@exemplo.test']);
});

test('o token não leva dados pessoais e deixa de servir quando a conta desaparece', async () => {
  const app = start();
  const created = await request(app).post('/auth/register').send(ana).expect(201);
  const claims = JSON.parse(Buffer.from(created.body.token.split('.')[1], 'base64url').toString('utf8'));
  assert.deepEqual(Object.keys(claims).sort(), ['exp', 'iat', 'uid']);
  await request(app).get('/auth/me').set(bearer(created)).expect(200);

  // A conta nova fica com o mesmo id numérico, mas a sessão antiga não entra nela
  const later = start();
  await request(later).post('/auth/register').send({ ...ana, email: 'rui@exemplo.test' }).expect(201);
  await request(later).get('/auth/me').set(bearer(created)).expect(403);
  await request(later).put('/auth/profile').set(bearer(created)).send({ name: 'Intruso' }).expect(403);
});

test('um ficheiro de contas ilegível para o arranque e fica como estava', () => {
  const broken = '[{"id":1,"email":"ana@';
  assert.throws(() => start(broken), /Recupere-o antes de arrancar/);
  assert.equal(fs.readFileSync(usersFile, 'utf8'), broken);
});

test('as contas antigas continuam a entrar', async () => {
  const { pbkdf2Sync } = require('node:crypto');
  const hash = pbkdf2Sync('antiga', 'sal', 100_000, 64, 'sha512').toString('hex');
  const app = start(JSON.stringify([{ id: 4, name: 'Rui', email: 'rui@exemplo.test', password: `sal:${hash}` }]));
  const login = await request(app).post('/auth/login').send({ email: 'rui@exemplo.test', password: 'antiga' });
  assert.deepEqual([login.status, login.body.user.id], [200, 4]);
  assert.equal(JSON.stringify(login.body).includes(hash), false);
});

test('dois registos ao mesmo tempo com o mesmo email criam uma só conta', async () => {
  const app = start();
  const both = await Promise.all([1, 2].map(() => request(app).post('/auth/register').send(ana)));
  assert.deepEqual(both.map((response) => response.status).sort(), [201, 409]);
  assert.equal(JSON.parse(fs.readFileSync(usersFile, 'utf8')).length, 1);
});

test('recusa dados fora dos limites e não mostra erros internos', async () => {
  const app = start();
  const post = (route, body) => request(app).post(route).send(body);
  await post('/auth/register', { ...ana, name: 'x'.repeat(121) }).expect(400);
  await post('/auth/register', { ...ana, email: 'sem-arroba' }).expect(400);
  await post('/auth/register', { ...ana, password: '1234567' }).expect(400);
  await post('/auth/register', { ...ana, name: 'x'.repeat(200_000) }).expect(413);
  await post('/training', { nome: 'Ana', email: 'sem-arroba', formacao: 'mesa' }).expect(400);

  process.env.SERVER_BASE_URL = 'http://127.0.0.1:1';
  const failed = await post('/training', { nome: 'Ana', email: ana.email, formacao: 'mesa' }).expect(500);
  delete process.env.SERVER_BASE_URL;
  assert.deepEqual(failed.body, { error: 'Erro interno do servidor' });
  assert.equal(failed.headers['x-powered-by'], undefined);
  assert.equal(failed.headers['x-content-type-options'], 'nosniff');
});
