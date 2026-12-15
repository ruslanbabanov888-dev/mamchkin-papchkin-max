import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../max-auth-client.js', import.meta.url), 'utf8');

{
  let calls = 0;
  const document = { documentElement: { classList: { add() {}, remove() {} } }, readyState: 'complete' };
  const window = {
    document, location: { reload() {} },
    MPPlatform: { isMax: false },
    fetch: async () => { calls++; throw new Error('Browser mode must not call MAX auth'); }
  };
  vm.runInNewContext(source, { window, String, Number, Object, Error });
  assert.equal((await window.MPMaxAuth.start()).skipped, true);
  assert.equal(calls, 0);
}

{
  const initData = 'auth_date=1800000000&user=%7B%22id%22%3A123%7D&hash=verified-test-hash';
  let request;
  const classes = new Set();
  const document = {
    readyState: 'complete',
    documentElement: { classList: { add: value => classes.add(value), remove: value => classes.delete(value) } },
    body: { appendChild() {} },
    getElementById() { return null; },
    createElement() { return { setAttribute() {}, style: {}, addEventListener() {} }; },
    addEventListener() {}
  };
  const window = {
    document, location: { reload() {} }, WebApp: { initData },
    MPPlatform: { isMax: true },
    fetch: async (url, options) => {
      request = { url, options };
      return new Response(JSON.stringify({ ok: true, token: 'signed-session-token', expires_at: 1800000900, user: { id: '123' } }), { status: 200 });
    }
  };
  vm.runInNewContext(source, { window, String, Number, Object, Error, Response, JSON });
  const result = await window.MPMaxAuth.start();
  assert.equal(result.ok, true);
  assert.equal(request.options.method, 'POST');
  assert.equal(JSON.parse(request.options.body).initData, initData, 'Send only the original signed MAX initData');
  assert.equal(window.MPMaxSession.getToken(), 'signed-session-token');
  assert.equal(window.MPMaxSession.getUser().id, '123');
  assert.equal(classes.has('max-auth-pending'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(window, 'localStorage'), false, 'Session must not be persisted in localStorage');
}

console.log('MAX client authentication checks passed.');
