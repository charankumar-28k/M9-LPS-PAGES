import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  sanitizeFileName,
  getSafeExtension,
  isPathTraversalAttempt,
  verifyFileSignature,
  validateUploadFile,
} from '../../shared/storage/fileValidation.js';

// Ensure production legacy blocking is active for security verification
process.env.NODE_ENV = 'production';

const [{ default: adminApp }, { default: rmApp }] = await Promise.all([
  import('../../backend/admin-server/index.js'),
  import('../../backend/rm-server/index.js'),
]);

function startServer(app) {
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function reqJson(baseUrl, path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }
  return { status: res.status, json };
}

test('File validation rejects path traversal, SVG, EXE, empty, and oversized files', async () => {
  assert.equal(isPathTraversalAttempt('../secret.jpg'), true);
  assert.equal(isPathTraversalAttempt('folder\\..\\file.png'), true);
  assert.equal(isPathTraversalAttempt('album-photo.jpg'), false);
  assert.equal(sanitizeFileName('../../my photo?.jpg'), '.._.._my_photo_.jpg');
  assert.equal(getSafeExtension('photo.JPG'), 'jpg');

  const svg = await validateUploadFile({ name: 'vector.svg', type: 'image/svg+xml', size: 120 }, 'product_upload');
  assert.equal(svg.valid, false);

  const exe = await validateUploadFile({ name: 'payload.exe', type: 'application/octet-stream', size: 512 }, 'product_upload');
  assert.equal(exe.valid, false);

  const empty = await validateUploadFile({ name: 'empty.jpg', type: 'image/jpeg', size: 0 }, 'product_upload');
  assert.equal(empty.valid, false);

  const oversized = await validateUploadFile({ name: 'huge.jpg', type: 'image/jpeg', size: 30 * 1024 * 1024 }, 'product_upload');
  assert.equal(oversized.valid, false);

  const valid = await validateUploadFile({ name: 'album.jpg', type: 'image/jpeg', size: 1024 }, 'product_upload');
  assert.equal(valid.valid, true);
  assert.equal(valid.ext, 'jpg');

  assert.equal(await verifyFileSignature(new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])]), 'image/jpeg'), true);
  assert.equal(await verifyFileSignature(new Blob([new Uint8Array([0x4d, 0x5a, 0x90, 0x00])]), 'image/jpeg'), false);
});

test('Admin server blocks legacy sync routes in production with 410 and unauthenticated protected routes with 401', async () => {
  const { server, baseUrl } = await startServer(adminApp);
  try {
    for (const [method, route] of [
      ['GET', '/api/admin/sync'],
      ['POST', '/api/admin/sync'],
      ['POST', '/api/admin/bookings'],
      ['POST', '/api/admin/internal/sync'],
    ]) {
      const r = await reqJson(baseUrl, route, { method, body: method === 'POST' ? {} : undefined });
      assert.equal(r.status, 410, `${method} ${route} should return 410 in production`);
    }

    for (const [method, route] of [
      ['GET', '/api/admin/auth/me'],
      ['GET', '/api/admin/staff'],
      ['GET', '/api/admin/event-enquiries'],
      ['GET', '/api/admin/product-orders'],
      ['GET', '/api/customer/profile'],
      ['GET', '/api/customer/product-orders'],
      ['GET', '/api/customer/galleries'],
      ['POST', '/api/products/checkout/validate'],
      ['POST', '/api/products/orders'],
      ['POST', '/api/media/authorize-upload'],
      ['POST', '/api/media/finalize'],
      ['POST', '/api/media/signed-url'],
      ['DELETE', '/api/media/00000000-0000-0000-0000-000000000000'],
    ]) {
      const r = await reqJson(baseUrl, route, { method, body: method === 'POST' ? {} : undefined });
      assert.equal(r.status, 401, `${method} ${route} without token should return 401`);
    }

    const badJwt = await reqJson(baseUrl, '/api/admin/auth/me', {
      headers: { Authorization: 'Bearer invalid.jwt.token' },
    });
    assert.equal(badJwt.status, 401, 'Invalid JWT must return 401');

    const webhook = await reqJson(baseUrl, '/api/payments/webhook', { method: 'POST', body: {} });
    assert.equal(webhook.status, 503, 'Deferred payment webhook without secret must return 503');
  } finally {
    server.close();
  }
});

test('RM/PM server blocks legacy sync routes in production with 410 and unauthenticated protected routes with 401', async () => {
  const { server, baseUrl } = await startServer(rmApp);
  try {
    for (const [method, route] of [
      ['GET', '/api/rm/sync'],
      ['POST', '/api/rm/sync'],
      ['POST', '/api/rm/internal/sync'],
    ]) {
      const r = await reqJson(baseUrl, route, { method, body: method === 'POST' ? {} : undefined });
      assert.equal(r.status, 410, `${method} ${route} should return 410 in production`);
    }

    for (const [method, route] of [
      ['GET', '/api/rm/auth/me'],
      ['GET', '/api/rm/ops/check'],
      ['GET', '/api/rm/event-enquiries'],
      ['GET', '/api/pm/orders'],
      ['PATCH', '/api/pm/orders/00000000-0000-0000-0000-000000000000/progress'],
    ]) {
      const r = await reqJson(baseUrl, route, { method, body: method === 'PATCH' ? { stageIndex: 2 } : undefined });
      assert.equal(r.status, 401, `${method} ${route} without token should return 401`);
    }
  } finally {
    server.close();
  }
});
