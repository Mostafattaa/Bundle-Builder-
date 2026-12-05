import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const catalogFile = new URL('./catalog.json', import.meta.url);

function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', ...headers });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
}

/**
 * The whole API: GET /api/catalog returns catalog.json.
 * Plain node:http instead of Express, since one read-only route needs no framework.
 */
export function createApiServer() {
  return createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');

    if (pathname !== '/api/catalog') {
      return sendJson(res, 404, { error: 'Not found' });
    }
    if (req.method !== 'GET') {
      return sendJson(res, 405, { error: 'Method not allowed' }, { Allow: 'GET' });
    }

    try {
      // Read on every request so edits to catalog.json show up without a restart.
      const catalog = await readFile(catalogFile, 'utf8');
      sendJson(res, 200, catalog, { 'Cache-Control': 'no-store' });
    } catch (error) {
      console.error('Could not read the catalog:', error);
      sendJson(res, 500, { error: 'Catalog unavailable' });
    }
  });
}
