import express from 'express';
import { config } from './config.js';
import { query } from './db.js';
import { validateContact } from './validate.js';
import { sendMail } from './mailer.js';

export const router = express.Router();

router.post('/api/contact', express.json({ limit: '8kb' }), async (req, res) => {
  if (req.body?.website) return res.json({ status: 'ok' }); // hidden field that only bots fill in
  const { errors, data } = validateContact(req.body);
  if (errors) return res.status(400).json({ status: 'invalid', errors });
  await query('INSERT INTO messages (name, email, topic, message) VALUES ($1, $2, $3, $4)',
    [data.name, data.email, data.topic, data.message]);
  await sendMail({
    to: config.contactNotifyTo,
    subject: `[Saytdan mesaj · ${data.topic}] ${data.name}`,
    text: `${data.message}\n\n—\n${data.name}\n${data.email}`,
  });
  res.json({ status: 'ok' });
});
