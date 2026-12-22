/**
 * Al Baraka static-site Worker.
 * Cloudflare Workers Static Assets currently ignores HTTP byte ranges when it
 * serves a static file directly. Video browsers (notably Safari/iOS) may need
 * a valid 206 response to seek reliably, so only /videos/* runs through this
 * Worker and is sliced into proper byte-range responses.
 */

function parseSingleByteRange(value, totalSize) {
  if (!value || !value.startsWith('bytes=')) return { unsupported: true };
  const spec = value.slice(6).trim();

  // Multipart ranges are unnecessary for this one short intro video. Ignore
  // them and let the browser receive the complete representation instead.
  if (spec.includes(',')) return { multipart: true };

  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return { invalid: true };

  let start;
  let end;
  if (!match[1]) {
    const suffixLength = Number(match[2]);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : totalSize - 1;
  }

  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || end < start || start >= totalSize) {
    return { invalid: true };
  }

  return { start, end: Math.min(end, totalSize - 1) };
}

function assetRequestWithoutRange(request) {
  const headers = new Headers(request.headers);
  headers.delete('Range');
  headers.delete('If-Range');
  return new Request(request.url, {
    method: 'GET',
    headers,
    redirect: request.redirect,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // The routing pattern is selective, but keep the path guard as defense in depth.
    if (!url.pathname.startsWith('/videos/')) {
      return env.ASSETS.fetch(request);
    }

    const rangeHeader = request.headers.get('Range');
    if (!rangeHeader || (request.method !== 'GET' && request.method !== 'HEAD')) {
      return env.ASSETS.fetch(request);
    }

    // Fetch the canonical complete asset from the same deployment version.
    // The file is intentionally small (about 3 MB) and the internal asset
    // service caches static files at Cloudflare's edge.
    const fullResponse = await env.ASSETS.fetch(assetRequestWithoutRange(request));
    if (!fullResponse.ok) return fullResponse;

    const bytes = new Uint8Array(await fullResponse.arrayBuffer());
    const totalSize = bytes.byteLength;
    const range = parseSingleByteRange(rangeHeader, totalSize);

    // If-Range asks for a full 200 response when the representation changed.
    const ifRange = request.headers.get('If-Range');
    if (ifRange) {
      const etag = fullResponse.headers.get('ETag');
      const lastModified = fullResponse.headers.get('Last-Modified');
      if (ifRange !== etag && ifRange !== lastModified) {
        return new Response(bytes, { status: 200, headers: new Headers(fullResponse.headers) });
      }
    }

    if (range?.multipart || range?.unsupported) {
      return new Response(bytes, {
        status: 200,
        headers: new Headers(fullResponse.headers),
      });
    }

    if (!range || range.invalid) {
      return new Response(null, {
        status: 416,
        headers: {
          'Accept-Ranges': 'bytes',
          'Content-Range': `bytes */${totalSize}`,
          'Cache-Control': fullResponse.headers.get('Cache-Control') || 'public, max-age=3600',
        },
      });
    }

    const { start, end } = range;
    const headers = new Headers(fullResponse.headers);
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Content-Range', `bytes ${start}-${end}/${totalSize}`);
    headers.set('Content-Length', String(end - start + 1));
    headers.set('Content-Type', fullResponse.headers.get('Content-Type') || 'video/mp4');

    return new Response(request.method === 'HEAD' ? null : bytes.slice(start, end + 1), {
      status: 206,
      headers,
    });
  },
};
