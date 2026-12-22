import assert from 'node:assert/strict';
import worker from '../worker/index.js';

const original = new Uint8Array(Array.from({ length: 64 }, (_, index) => index));
let calls = 0;
const env = {
  ASSETS: {
    async fetch(request) {
      calls += 1;
      assert.equal(new URL(request.url).pathname, '/videos/test.mp4');
      assert.equal(request.headers.has('Range'), false, 'the internal asset lookup must not inherit Range');
      return new Response(original, {
        status: 200,
        headers: {
          'Content-Type': 'video/mp4',
          'Content-Length': String(original.length),
          'ETag': '"test-v1"',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    },
  },
};

const request = (range, extra = {}) => new Request('https://bakery.example/videos/test.mp4', {
  method: extra.method || 'GET',
  headers: { ...(range ? { Range: range } : {}), ...(extra.headers || {}) },
});

let response = await worker.fetch(request('bytes=10-19'), env);
assert.equal(response.status, 206);
assert.equal(response.headers.get('Content-Range'), 'bytes 10-19/64');
assert.equal(response.headers.get('Content-Length'), '10');
assert.equal(response.headers.get('Content-Type'), 'video/mp4');
assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [...original.slice(10, 20)]);

response = await worker.fetch(request('bytes=-8'), env);
assert.equal(response.status, 206);
assert.equal(response.headers.get('Content-Range'), 'bytes 56-63/64');
assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [...original.slice(56)]);

response = await worker.fetch(request('bytes=40-'), env);
assert.equal(response.status, 206);
assert.equal(response.headers.get('Content-Range'), 'bytes 40-63/64');

response = await worker.fetch(request('bytes=100-120'), env);
assert.equal(response.status, 416);
assert.equal(response.headers.get('Content-Range'), 'bytes */64');

response = await worker.fetch(request('bytes=0-9', { headers: { 'If-Range': '"old-version"' } }), env);
assert.equal(response.status, 200, 'a stale If-Range validator must return the full representation');
assert.equal((await response.arrayBuffer()).byteLength, 64);

response = await worker.fetch(request('bytes=0-9', { method: 'HEAD' }), env);
assert.equal(response.status, 206);
assert.equal(response.headers.get('Content-Length'), '10');
assert.equal(await response.text(), '');

response = await worker.fetch(request(null), env);
assert.equal(response.status, 200);
assert.equal((await response.arrayBuffer()).byteLength, 64);

const otherAssetEnv = { ASSETS: { fetch: async req => new Response(`asset:${new URL(req.url).pathname}`) } };
response = await worker.fetch(new Request('https://bakery.example/css/site.css'), otherAssetEnv);
assert.equal(await response.text(), 'asset:/css/site.css');

console.log(`Worker range tests passed (${calls} video asset fetches plus static passthrough).`);
