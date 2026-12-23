const express = require('express');
const prisma = require('../prisma');
const { requireAdmin } = require('../auth');

const router = express.Router();

const MAX_FIELD = 254;
const text = (value) => (typeof value === 'string' ? value.trim() : '');

router.post('/', async (req, res, next) => {
  try {
    const nome = text(req.body?.nome || req.body?.name);
    const email = text(req.body?.email);
    const formacao = text(req.body?.formacao || req.body?.training);

    if (!nome || !email || !formacao) {
      return res.status(400).json({ error: 'Campos obrigatórios em falta.' });
    }
    if (!email.includes('@') || [nome, email, formacao].some((value) => value.length > MAX_FIELD)) {
      return res.status(400).json({ error: 'Os dados da inscrição são inválidos.' });
    }

    const registration = await prisma.training.create({
      data: { nome, email, formacao },
    });

    return res.status(201).json({ success: true, registration });
  } catch (err) {
    return next(err);
  }
});

router.get('/', requireAdmin, async (req, res, next) => {
  try {
    const items = await prisma.training.findMany({ orderBy: { createdAt: 'desc' } });
    return res.json({ items });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
