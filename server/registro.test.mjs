import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdtempSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { createServer } from './index.mjs';

const slot = new Date(Date.now() + 86400000).toISOString().slice(0, 10) + 'T10:30';
const request = {
  name: '  María O’Neill  ', email: 'prueba@example.org', phone: '+57 300 000 0000',
  service: 'orientacion', preferredDate: null, preferredTime: 'sin-preferencia',
  consent: true, timezone: 'America/Bogota',
};

async function fixture(t, overrides = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'regenerate-test-'));
  const path = join(dir, 'solicitudes.sqlite');
  const config = {
    DATABASE_PATH: path, PUBLIC_BOOKING_ENDPOINT: '/api/solicitudes',
    PUBLIC_PRIVACY_CONTROLLER: 'Prueba', PUBLIC_PRIVACY_CONTACT: 'datos@example.org',
    PUBLIC_RETENTION_DAYS: '30', BOOKING_SLOTS: [slot, slot, '2000-01-01T08:00', 'no-valido'].join(','),
    ...overrides,
  };
  let server;
  async function start() {
    if (server) await new Promise(resolve => server.close(resolve));
    server = createServer(config);
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const url = 'http://127.0.0.1:' + server.address().port;
    const send = (data, headers = {}) => fetch(url + '/api/solicitudes', {
      method: 'POST', headers: { origin: url, 'content-type': 'application/json', ...headers },
      body: typeof data === 'string' ? data : JSON.stringify(data),
    });
    const slots = async () => (await fetch(url + '/api/horarios')).json();
    return { path, url, send, slots, restart: start };
  }
  t.after(async () => {
    if (server) await new Promise(resolve => server.close(resolve));
    rmSync(dir, { recursive: true, force: true });
  });
  return start();
}

test('guarda el contacto, admite varios sin reserva y evita duplicar la misma hora', async t => {
  const { send, path, slots, restart, url } = await fixture(t);
  assert.deepEqual(await slots(), { slots: [slot] });
  assert.equal((await fetch(url + '/')).status, 200);
  assert.equal((await fetch(url + '/solicitudes.sqlite')).status, 404);
  const saved = await send(request);
  assert.equal(saved.status, 201);
  const receipt = await saved.json();
  assert.equal(receipt.registered, true);
  assert.equal(receipt.slot, null);
  assert.equal((await send(request)).status, 201);
  const pair = await Promise.all([send({ ...request, slot }), send({ ...request, slot })]);
  assert.deepEqual(pair.map(r => r.status).sort(), [201, 409]);
  assert.equal((await pair.find(r => r.status === 201).json()).slot, slot);
  const second = await restart();
  assert.deepEqual(await second.slots(), { slots: [] });
  assert.equal((await second.send({ ...request, slot })).status, 409);
  const db = new DatabaseSync(path);
  try {
    assert.equal(statSync(path).mode & 0o777, 0o600);
    const row = db.prepare('SELECT * FROM solicitudes WHERE id = ?').get(receipt.id);
    assert.equal(row.name, request.name.trim());
    assert.equal(row.email, request.email);
    assert.equal(row.consent, 1);
    assert.equal(db.prepare('SELECT count(*) AS n FROM solicitudes').get().n, 3);
    db.prepare('UPDATE solicitudes SET created_at = 0 WHERE id = ?').run(receipt.id);
    await restart();
    assert.equal(db.prepare('SELECT count(*) AS n FROM solicitudes').get().n, 2);
  } finally { db.close(); }
});

test('rechaza datos inválidos y limita intentos sin registrar filas', async t => {
  const { send, path } = await fixture(t);
  assert.equal((await send(request, { origin: 'https://otro.example.org' })).status, 403);
  assert.equal((await send(request, { 'content-type': 'text/plain' })).status, 415);
  assert.equal((await send('x'.repeat(5000))).status, 413);
  assert.equal((await send('{')).status, 400);
  assert.equal((await send({ ...request, slot: '2000-01-01T08:00' })).status, 409);
  for (const invalid of [
    { consent: false }, { name: '   ' }, { email: 'a@@b.com' }, { phone: '-------' },
    { service: 'otra' }, { preferredDate: '2020-01-01' }, { preferredDate: '2099-02-31' },
  ]) assert.equal((await send({ ...request, ...invalid })).status, 422);
  assert.equal((await send(request)).status, 429);
  const db = new DatabaseSync(path, { readOnly: true });
  try { assert.equal(db.prepare('SELECT count(*) AS n FROM solicitudes').get().n, 0); }
  finally { db.close(); }
});

test('sin aviso de privacidad no crea base, no publica horas ni recibe datos', async t => {
  const { path, slots, send } = await fixture(t, { PUBLIC_PRIVACY_CONTACT: '' });
  assert.deepEqual(await slots(), { slots: [] });
  assert.equal((await send(request)).status, 503);
  assert.throws(() => statSync(path), { code: 'ENOENT' });
});

test('con Cal.com solo registra contactos y bloquea reservas locales', async t => {
  const { send, slots } = await fixture(t, { PUBLIC_CAL_URL: 'https://cal.com/prueba/consulta' });
  assert.deepEqual(await slots(), { slots: [] });
  assert.equal((await send({ ...request, slot })).status, 409);
  assert.equal((await send(request)).status, 201);
});
