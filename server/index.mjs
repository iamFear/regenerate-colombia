import { randomUUID } from 'node:crypto';
import { chmodSync, mkdirSync, realpathSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer as httpServer } from 'node:http';
import { gzipSync } from 'node:zlib';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.avif': 'image/avif', '.txt': 'text/plain', '.xml': 'application/xml',
};

async function servePage(path, req, res) {
  // Rutas limpias: /privacidad -> /privacidad/index.html (formato de directorios de Astro).
  const file = path === '/' ? '/index.html' : /^\/[\w-]+\/?$/.test(path) ? `${path.replace(/\/$/, '')}/index.html` : path;
  const type = mime[extname(file)];
  if (!['GET', 'HEAD'].includes(req.method) || !type || !/^\/(?:[\w-]+\/)*[\w-][\w.-]*$/.test(file)) {
    return res.writeHead(404).end();
  }
  try {
    let data = await readFile(join(dist, file));
    const headers = {};
    // Compresión para texto (Netlify ya la aplica en producción; aquí cubre servidor propio y CI).
    if (/^(text\/|application\/(javascript|xml))|svg/.test(type) && /\bgzip\b/.test(req.headers['accept-encoding'] || '') && data.length > 1024) {
      data = gzipSync(data); headers['Content-Encoding'] = 'gzip'; headers.Vary = 'Accept-Encoding';
    }
    res.writeHead(200, {
      ...headers,
      'Content-Type': type, 'Content-Length': data.length,
      'Cache-Control': file.startsWith('/_astro/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    }).end(req.method === 'HEAD' ? undefined : data);
  } catch {
    res.writeHead(404).end();
  }
}

function validDate(day) {
  return typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
}

function validate(data) {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
  return data?.consent === true && data.timezone === 'America/Bogota' &&
    typeof data.name === 'string' && data.name.trim().length >= 2 && data.name.length <= 100 &&
    /\p{L}/u.test(data.name) && !/\p{Cc}/u.test(data.name) &&
    typeof data.email === 'string' && data.email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) &&
    typeof data.phone === 'string' && data.phone.length <= 25 && /^\+?[0-9() .-]{7,25}$/.test(data.phone) &&
    /^\d{7,15}$/.test(data.phone.replace(/\D/g, '')) &&
    ['orientacion', 'test', 'seguimiento', 'orientarme'].includes(data.service) &&
    ['sin-preferencia', 'manana', 'tarde'].includes(data.preferredTime) &&
    (data.preferredDate == null || (validDate(data.preferredDate) && data.preferredDate >= today));
}

function openRegistry(env, days) {
  const path = resolve(env.DATABASE_PATH || join(homedir(), '.regenerate', 'solicitudes.sqlite'));
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  if ((realpathSync(dirname(path)) + sep).startsWith(realpathSync(dist) + sep)) {
    throw new Error('La base de datos debe estar fuera de dist.');
  }
  const db = new DatabaseSync(path);
  chmodSync(path, 0o600);
  db.exec(`PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS solicitudes (
      id TEXT PRIMARY KEY, created_at INTEGER NOT NULL, name TEXT NOT NULL,
      email TEXT NOT NULL, phone TEXT NOT NULL, service TEXT NOT NULL,
      preferred_date TEXT, preferred_time TEXT NOT NULL, timezone TEXT NOT NULL,
      consent INTEGER NOT NULL CHECK(consent = 1), slot TEXT UNIQUE
    ) STRICT`);
  const purge = db.prepare('DELETE FROM solicitudes WHERE created_at <= ?');
  const retention = days * 86400000;
  const clean = () => purge.run(Date.now() - retention);
  clean();
  const timer = setInterval(() => {
    try { clean(); } catch { console.error('Fallo al depurar las solicitudes.'); }
  }, 3600000).unref();

  const configured = env.PUBLIC_CAL_URL?.trim() ? '' : env.BOOKING_SLOTS || '';
  const slots = [...new Set(configured.split(',').map(s => s.trim()).filter(Boolean))].sort();
  const occupied = db.prepare('SELECT slot FROM solicitudes WHERE slot IS NOT NULL');
  const insert = db.prepare(`INSERT INTO solicitudes
    (id, created_at, name, email, phone, service, preferred_date, preferred_time, timezone, consent, slot)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?) ON CONFLICT(slot) DO NOTHING`);
  function available(slot) {
    // Bogotá uses UTC−05:00. Hide appointments that would outlive their registration.
    const start = Date.parse(slot + ':00-05:00');
    return validDate(slot.slice(0, 10)) && /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(slot)
      && start > Date.now() && start < Date.now() + retention;
  }
  return {
    freeSlots() {
      const taken = new Set(occupied.all().map(row => row.slot));
      return slots.filter(slot => available(slot) && !taken.has(slot));
    },
    register(data) {
      const slot = data.slot ?? null;
      if (slot !== null && (!slots.includes(slot) || !available(slot))) return null;
      const id = randomUUID();
      const result = insert.run(id, Date.now(), data.name.trim(), data.email, data.phone.trim(),
        data.service, slot?.slice(0, 10) ?? data.preferredDate ?? null, data.preferredTime, data.timezone, slot);
      return result.changes === 1 ? { registered: true, id, slot } : null;
    },
    close() { clearInterval(timer); db.close(); },
  };
}

export function createServer(env = process.env) {
  const days = Number(env.PUBLIC_RETENTION_DAYS);
  const enabled = env.PUBLIC_BOOKING_ENDPOINT?.trim() === '/api/solicitudes' &&
    env.PUBLIC_PRIVACY_CONTROLLER?.trim() && env.PUBLIC_PRIVACY_CONTACT?.trim() &&
    Number.isInteger(days) && days >= 1 && days <= 3650;
  const origin = env.SITE_URL ? new URL(env.SITE_URL).origin : null;
  const registry = enabled ? openRegistry(env, days) : null;
  const attempts = new Map();
  const reset = setInterval(() => attempts.clear(), 60000).unref();
  const server = httpServer({ requestTimeout: 15000 }, async (req, res) => {
    const path = req.url.split('?')[0];
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (!path.startsWith('/api/')) return servePage(path, req, res);
    const reply = (status, body = { registered: false }) =>
      res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(body));
    try {
      if (path === '/api/horarios' && req.method === 'GET') return reply(200, { slots: registry?.freeSlots() ?? [] });
      if (path !== '/api/solicitudes') return reply(404);
      if (req.method !== 'POST') return reply(405);
      if (!registry) return reply(503);
      const host = req.headers.host;
      const expected = origin || (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? 'http://' + host : null);
      if (!expected || req.headers.origin !== expected) return reply(403);
      if (req.headers['content-type']?.split(';')[0].trim() !== 'application/json') return reply(415);
      const ip = req.socket.remoteAddress;
      const count = attempts.get(ip) || 0;
      if (count >= 10) return reply(429);
      attempts.set(ip, count + 1);
      const chunks = [];
      let bytes = 0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 4096) return reply(413);
        chunks.push(chunk);
      }
      let data;
      try { data = JSON.parse(Buffer.concat(chunks).toString()); } catch { return reply(400); }
      if (!validate(data)) return reply(422);
      const saved = registry.register(data);
      return saved ? reply(201, saved) : reply(409);
    } catch {
      return reply(503);
    }
  });
  server.once('close', () => { clearInterval(reset); registry?.close(); });
  return server;
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 4322);
  const host = process.env.HOST || '127.0.0.1';
  createServer().listen(port, host, () => console.log('Regenerate en http://' + host + ':' + port));
}
