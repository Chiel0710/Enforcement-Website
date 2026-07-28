import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';
import 'dotenv/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = process.cwd();
const port = process.env.PORT || 3000;

const mimeTypes = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const CONTACT_TO = process.env.CONTACT_TO || 'mv@enforcement-bv.nl';
const CONTACT_FROM = process.env.CONTACT_FROM || process.env.SMTP_USER;

function isSmtpConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

let transporter = null;
function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

function readBody(req, maxBytes = 1e6) {
  return new Promise((resolve, reject) => {
    let body = '';
    let tooLarge = false;
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > maxBytes) {
        tooLarge = true;
        req.destroy();
      }
    });
    req.on('end', () => {
      if (tooLarge) reject(new Error('payload too large'));
      else resolve(body);
    });
    req.on('error', reject);
  });
}

async function handleContact(req, res) {
  let data;
  try {
    const raw = await readBody(req);
    data = JSON.parse(raw || '{}');
  } catch {
    return sendJson(res, 400, { ok: false, error: 'Ongeldige aanvraag.' });
  }

  const { name, company, email, phone, subject, message, website } = data;

  // Honeypot: real visitors never fill this hidden field in. Bots often do.
  // Pretend success so the bot doesn't learn anything, but skip sending mail.
  if (website) {
    return sendJson(res, 200, { ok: true });
  }

  if (!name || !email || !message) {
    return sendJson(res, 400, { ok: false, error: 'Naam, e-mail en bericht zijn verplicht.' });
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return sendJson(res, 400, { ok: false, error: 'Vul een geldig e-mailadres in.' });
  }

  const tp = getTransporter();
  if (!tp) {
    console.error('[contact] SMTP is not configured — see .env.example');
    return sendJson(res, 500, { ok: false, error: 'E-mail is momenteel niet beschikbaar. Probeer het later opnieuw of bel ons direct.' });
  }

  const lines = [
    `Naam: ${name}`,
    `Bedrijf: ${company || '-'}`,
    `E-mail: ${email}`,
    `Telefoon: ${phone || '-'}`,
    `Onderwerp: ${subject || '-'}`,
    '',
    message,
  ];

  try {
    const info = await tp.sendMail({
      from: CONTACT_FROM,
      to: CONTACT_TO,
      replyTo: email,
      subject: `Nieuw bericht via website: ${subject || 'Algemeen'} — ${name}`,
      text: lines.join('\n'),
    });
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.log('[contact] preview (test SMTP only):', previewUrl);
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('[contact] sendMail failed:', err.message);
    return sendJson(res, 500, { ok: false, error: 'Versturen is mislukt. Probeer het later opnieuw of bel ons direct.' });
  }
}

function serveStatic(req, res, urlPath) {
  const filePath = path.join(root, urlPath);

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      const ext = path.extname(urlPath).toLowerCase();
      const looksLikePage = ext === '' || ext === '.html';
      if (looksLikePage) {
        const notFoundFile = urlPath.startsWith('/en/') ? 'en/404.html' : '404.html';
        fs.readFile(path.join(root, notFoundFile), (err404, data404) => {
          if (err404) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found: ' + urlPath);
            return;
          }
          res.writeHead(404, { 'Content-Type': 'text/html' });
          res.end(data404);
        });
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found: ' + urlPath);
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);

  if (req.method === 'POST' && urlPath === '/api/contact') {
    handleContact(req, res);
    return;
  }

  if (urlPath === '/') urlPath = '/index.html';
  serveStatic(req, res, urlPath);
});

server.listen(port, () => {
  console.log(`Serving ${root} at http://localhost:${port}`);
  console.log(isSmtpConfigured() ? '[contact] SMTP configured — form will send real e-mail.' : '[contact] SMTP not configured — copy .env.example to .env and fill in credentials to enable e-mail.');
});
