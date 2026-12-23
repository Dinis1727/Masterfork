const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { promisify } = require('node:util');
const jwtUtils = require('../utils/jwt');
const { HttpError } = require('../utils/http');

const pbkdf2 = promisify(crypto.pbkdf2);

const DATA_DIR = process.env.MASTERFORK_DATA_DIR || path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;
const PASSWORD_ROUNDS = 210_000;
const OLD_PASSWORD_ROUNDS = 100_000; // contas criadas antes de o número de voltas ficar guardado

/**
 * Um ficheiro ilegível para o arranque de propósito: continuar com a lista vazia
 * faria o registo seguinte apagar todas as contas.
 */
const loadUsers = () => {
  if (!fs.existsSync(USERS_FILE)) return [];
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
  } catch (error) {
    throw new Error(`Não foi possível ler ${USERS_FILE}. Recupere-o antes de arrancar.`, { cause: error });
  }
  if (!Array.isArray(parsed)) throw new Error(`${USERS_FILE} não tem uma lista de contas.`);
  return parsed.map((user) => ({ ...user, id: Number(user.id) }));
};

/** Escreve ao lado e só depois troca, para nunca ficar um ficheiro a meio. */
const saveUsers = (data) => {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const draft = `${USERS_FILE}.tmp`;
  fs.writeFileSync(draft, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(draft, USERS_FILE);
};

let users = loadUsers();

const commit = (next) => {
  saveUsers(next);
  users = next;
};

// Identificador que nunca se repete, ao contrário do id numérico: é ele que liga as encomendas ao cliente
if (users.some((user) => !user.uid)) {
  commit(users.map((user) => (user.uid ? user : { ...user, uid: crypto.randomUUID() })));
}

const nextUserId = () => Math.max(0, ...users.map((user) => Number(user.id) || 0)) + 1;

const text = (value) => (typeof value === 'string' ? value.trim() : '');

const readName = (value) => {
  const name = text(value);
  if (!name) throw new HttpError(400, 'O nome é obrigatório.');
  if (name.length > MAX_NAME) throw new HttpError(400, `O nome pode ter até ${MAX_NAME} caracteres.`);
  return name;
};

const readEmail = (value) => {
  const email = text(value).toLowerCase();
  if (!email) throw new HttpError(400, 'O email é obrigatório.');
  if (email.length > MAX_EMAIL || !EMAIL.test(email)) throw new HttpError(400, 'O email é inválido.');
  return email;
};

const readPhone = (value) => {
  const raw = text(value);
  const digits = raw.replace(/\D/g, '');
  if (!digits) throw new HttpError(400, 'O telemóvel é obrigatório.');
  if (digits.length < 9 || digits.length > 15) throw new HttpError(400, 'O número de telemóvel é inválido.');
  return raw.startsWith('+') ? `+${digits}` : digits;
};

const requireFreeEmail = (email, uid) => {
  if (users.some((user) => user.email === email && user.uid !== uid)) {
    throw new HttpError(409, 'Email já registado.');
  }
};

const derive = (password, salt, rounds) => pbkdf2(password, salt, rounds, 64, 'sha512');

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await derive(password, salt, PASSWORD_ROUNDS);
  return `${salt}:${hash.toString('hex')}:${PASSWORD_ROUNDS}`;
};

const verifyPassword = async (password, stored) => {
  const [salt, hash, rounds] = String(stored).split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const derived = await derive(password, salt, Number(rounds) || OLD_PASSWORD_ROUNDS);
  return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
};

// Comparada quando o email não existe, para a resposta demorar o mesmo e não denunciar quem tem conta
const NO_ACCOUNT = `${'0'.repeat(32)}:${'0'.repeat(128)}:${PASSWORD_ROUNDS}`;

const checkPassword = async (user, value) => {
  const password = text(value).slice(0, MAX_PASSWORD);
  const valid = await verifyPassword(password, user ? user.password : NO_ACCOUNT);
  return Boolean(user && valid);
};

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone || '',
});

const session = (user) => ({ user: toPublicUser(user), token: jwtUtils.generateAccessToken(user) });

exports.toPublicUser = toPublicUser;
exports.findByUid = (uid) => users.find((user) => user.uid === uid) || null;

exports.register = async ({ name, email, password, phone }) => {
  const account = { name: readName(name), email: readEmail(email), phone: readPhone(phone) };
  const cleanedPassword = text(password);
  if (cleanedPassword.length < MIN_PASSWORD) {
    throw new HttpError(400, `A palavra-passe deve ter pelo menos ${MIN_PASSWORD} caracteres.`);
  }
  if (cleanedPassword.length > MAX_PASSWORD) {
    throw new HttpError(400, `A palavra-passe pode ter até ${MAX_PASSWORD} caracteres.`);
  }
  requireFreeEmail(account.email);

  const hashed = await hashPassword(cleanedPassword);
  // Outro registo com o mesmo email pode ter terminado enquanto a palavra-passe era calculada
  requireFreeEmail(account.email);

  const user = { id: nextUserId(), uid: crypto.randomUUID(), ...account, password: hashed };
  commit([...users, user]);
  return session(user);
};

exports.login = async ({ email, password }) => {
  const cleanedEmail = text(email).toLowerCase();
  if (!cleanedEmail || !text(password)) {
    throw new HttpError(400, 'Email e palavra-passe são obrigatórios.');
  }

  const user = users.find((entry) => entry.email === cleanedEmail);
  if (!(await checkPassword(user, password))) {
    throw new HttpError(401, 'Email ou palavra-passe incorretos.');
  }
  return session(user);
};

exports.update = async (uid, { name, email, phone, currentPassword }) => {
  const found = () => {
    const user = exports.findByUid(uid);
    if (!user) throw new HttpError(404, 'Utilizador não encontrado.');
    return user;
  };

  const before = found();
  const changes = {
    name: name !== undefined ? readName(name) : before.name,
    email: email !== undefined ? readEmail(email) : before.email,
    phone: readPhone(phone !== undefined ? phone : before.phone),
  };

  // O email é a chave de entrada na conta: quem apanhar uma sessão aberta não o pode trocar
  if (changes.email !== before.email && !(await checkPassword(before, currentPassword))) {
    throw new HttpError(400, 'Para mudar o email, indique a palavra-passe atual.');
  }
  requireFreeEmail(changes.email, uid);

  const updated = { ...found(), ...changes };
  commit(users.map((user) => (user.uid === uid ? updated : user)));
  return session(updated);
};
