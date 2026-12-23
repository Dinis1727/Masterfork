const http = require('node:http');
const https = require('node:https');
const { URL } = require('node:url');
const { HttpError } = require('../utils/http');

const UPSTREAM_TIMEOUT = 10_000;
const MAX_ITEMS = 50;
const MAX_LENGTH = { name: 120, email: 254, business: 160, services: 160, message: 2000, cartSummary: 5000 };
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const getServerBaseUrl = () => process.env.SERVER_BASE_URL || 'http://localhost:3002';

const isObject = (value) => value && typeof value === 'object';
const sanitise = (value) => (typeof value === 'string' ? value.trim() : '');
const toNumber = (value) => {
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : null;
};

const upstreamRequest = (method, pathname, payload, authHeader, adminKey) =>
  new Promise((resolve, reject) => {
    try {
      const target = new URL(pathname, getServerBaseUrl());
      const isHttps = target.protocol === 'https:';
      const body = payload ? JSON.stringify(payload) : null;
      const headers = {
        'Content-Type': 'application/json',
      };
      if (authHeader) headers.Authorization = authHeader;
      if (adminKey) headers['X-Admin-Key'] = adminKey;
      if (body) headers['Content-Length'] = Buffer.byteLength(body);

      const options = {
        hostname: target.hostname,
        port: target.port || (isHttps ? 443 : 80),
        path: `${target.pathname}${target.search}`,
        method,
        headers,
      };

      const requestFn = isHttps ? https.request : http.request;
      const req = requestFn(options, (resp) => {
        let data = '';
        resp.on('data', (chunk) => {
          data += chunk;
        });
        resp.on('end', () => {
          let json = {};
          if (data) {
            try {
              json = JSON.parse(data);
            } catch (error) {
              json = {};
            }
          }
          if (resp.statusCode >= 200 && resp.statusCode < 300) {
            resolve(json);
            return;
          }
          // Só as recusas do serviço de dados chegam ao browser: as falhas internas ficam no registo
          reject(
            resp.statusCode < 500
              ? new HttpError(resp.statusCode, json.error || 'Pedido recusado.')
              : new Error(`O serviço de dados respondeu ${resp.statusCode} em ${pathname}`),
          );
        });
      });
      req.setTimeout(UPSTREAM_TIMEOUT, () => {
        req.destroy(new Error(`O serviço de dados não respondeu em ${pathname}`));
      });
      req.on('error', reject);
      if (body) req.write(body);
      req.end();
    } catch (error) {
      reject(error);
    }
  });

const normaliseItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items
    .map((raw) => {
      if (!isObject(raw)) return null;
      const name = sanitise(raw.name);
      const qty = toNumber(raw.qty);
      if (!name || !qty || qty <= 0) return null;
      const price = toNumber(raw.price);
      const lineTotal = toNumber(raw.lineTotal);
      const item = {
        name,
        qty,
      };
      const id = sanitise(raw.id);
      if (id) item.id = id;
      if (price !== null) item.price = price;
      if (lineTotal !== null) item.lineTotal = lineTotal;
      const image = sanitise(raw.image);
      if (image) item.image = image;
      return item;
    })
    .filter(Boolean);
};

const validateOrderPayload = (data = {}) => {
  const errors = [];
  const payload = {};

  const name = sanitise(data.name);
  const email = sanitise(data.email);
  const missingName = !name;
  const missingEmail = !email;

  if (missingName && missingEmail) {
    errors.push('Nome e email são obrigatórios.');
  } else if (missingName) {
    errors.push('Nome é obrigatório.');
  } else if (missingEmail) {
    errors.push('Email é obrigatório.');
  } else if (!EMAIL.test(email)) {
    errors.push('O email é inválido.');
  }

  if (!missingName) {
    payload.name = name;
  }

  if (!missingEmail) {
    payload.email = email;
  }

  const business = sanitise(data.business);
  if (business) payload.business = business;

  const services = sanitise(data.services);
  if (services) payload.services = services;
  if (!services) payload.services = 'Loja Online';

  const message = sanitise(data.message);
  if (message) payload.message = message;

  const cartSummary = sanitise(data.cartSummary);
  if (cartSummary) payload.cartSummary = cartSummary;

  Object.entries(MAX_LENGTH).forEach(([field, max]) => {
    if (payload[field]?.length > max) errors.push(`O campo "${field}" pode ter até ${max} caracteres.`);
  });

  if (Array.isArray(data.items) && data.items.length > MAX_ITEMS) {
    errors.push(`A encomenda pode ter até ${MAX_ITEMS} produtos diferentes.`);
    return { errors, payload };
  }

  const items = normaliseItems(data.items);
  if (items.length > 0) payload.items = items;

  const total = toNumber(data.total);
  if (total !== null && total >= 0) payload.total = total;

  return { errors, payload };
};

const listOrders = async (authHeader) => upstreamRequest('GET', '/orders', null, authHeader);

const createOrder = async (payload, authHeader) =>
  upstreamRequest('POST', '/orders', payload, authHeader);

module.exports = {
  listOrders,
  createOrder,
  validateOrderPayload,
  callUpstream: upstreamRequest,
};
