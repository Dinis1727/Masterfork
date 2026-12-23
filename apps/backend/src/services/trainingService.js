const ordersService = require('./ordersService');

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MAX_FIELD = 254;
const sanitise = (value) => (typeof value === 'string' ? value.trim() : '');

const validate = (data = {}) => {
  const errors = [];
  const payload = {};

  const nome = sanitise(data.nome || data.name);
  const email = sanitise(data.email);
  const formacao = sanitise(data.formacao || data.training);

  if (!nome) errors.push('Nome é obrigatório.');
  if (!email) errors.push('Email é obrigatório.');
  if (!formacao) errors.push('Área de formação é obrigatória.');

  if (email && !EMAIL.test(email)) errors.push('O email é inválido.');
  if ([nome, email, formacao].some((value) => value.length > MAX_FIELD)) {
    errors.push(`Cada campo pode ter até ${MAX_FIELD} caracteres.`);
  }

  if (!errors.length) {
    payload.nome = nome;
    payload.email = email;
    payload.formacao = formacao;
  }

  return { errors, payload };
};

const register = async (payload) => ordersService.callUpstream('POST', '/training', payload);

const list = async (adminKey) => ordersService.callUpstream('GET', '/training', null, null, adminKey);

module.exports = {
  validate,
  register,
  list,
};
