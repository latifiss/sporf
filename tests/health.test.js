const test = require('node:test');
const assert = require('node:assert/strict');
const requestContext = require('../middleware/requestContext');

test('request context accepts a safe caller-provided request id', () => {
  const req = { get: () => 'client-request-123' };
  const headers = {};
  const res = { setHeader: (key, value) => { headers[key] = value; } };
  let continued = false;

  requestContext(req, res, () => { continued = true; });

  assert.equal(req.id, 'client-request-123');
  assert.equal(headers['X-Request-Id'], 'client-request-123');
  assert.equal(continued, true);
});

test('request context replaces an unsafe caller-provided request id', () => {
  const req = { get: () => 'bad request id\r\n' };
  const headers = {};
  const res = { setHeader: (key, value) => { headers[key] = value; } };

  requestContext(req, res, () => {});

  assert.match(req.id, /^[0-9a-f-]{36}$/i);
  assert.equal(headers['X-Request-Id'], req.id);
});
