import { createServer } from 'node:http';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, promises as fs } from 'node:fs';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import Busboy from 'busboy';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = process.env.PORT || 4173;
const newsVisitsFile = process.env.MALEDICTA_NEWS_VISITS_FILE
  || join(root, '..', '.maledicta-data', 'news-visits.json');
const newsVisitWindow = 24 * 60 * 60 * 1000;
const newsVisitorCookie = 'maledicta_news_visitor';
const maxBytes = 10 * 1024 * 1024;
const allowedMime = new Set(['image/png', 'image/jpeg']);
let newsVisitsQueue = Promise.resolve();

const readUpload = (request) => new Promise((resolve, reject) => {
  const contentType = request.headers['content-type'] || '';
  if (!contentType.startsWith('multipart/form-data')) return reject(new Error('FORMATO_MULTIPART'));
  const busboy = Busboy({ headers: request.headers, limits: { fileSize: maxBytes, files: 1 } });
  let upload = null;
  let tooLarge = false;
  busboy.on('file', (fieldName, stream, info) => {
    if (fieldName !== 'image') return stream.resume();
    const chunks = [];
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('limit', () => { tooLarge = true; });
    stream.on('end', () => { upload = { buffer: Buffer.concat(chunks), mime: info.mimeType, name: info.filename }; });
  });
  busboy.on('finish', () => tooLarge ? reject(new Error('TAMANO')) : upload ? resolve(upload) : reject(new Error('FALTA_IMAGEN')));
  busboy.on('error', reject);
  request.pipe(busboy);
});

const getDimensions = (buffer, mime) => {
  if (mime === 'image/png' && buffer.length > 24 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
  }
  if (mime === 'image/jpeg' && buffer.subarray(0, 2).equals(Buffer.from([255, 216]))) {
    let offset = 2;
    while (offset + 9 < buffer.length) {
      if (buffer[offset] !== 255) { offset += 1; continue; }
      const marker = buffer[offset + 1];
      const length = buffer.readUInt16BE(offset + 2);
      if ([192, 193, 194, 195, 216].includes(marker) && offset + 8 < buffer.length) {
        return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
      }
      offset += 2 + length;
    }
  }
  return null;
};

const validateUpload = ({ buffer, mime, name }) => {
  const dimensions = getDimensions(buffer, mime);
  if (!allowedMime.has(mime) || !dimensions) throw new Error('IMAGEN_INVALIDA');
  if (dimensions.width < 512 || dimensions.height < 512) throw new Error('RESOLUCION');
  return { nombreArchivo: name, tamano: buffer.length, dimensiones: dimensions, fechaSubida: new Date().toISOString() };
};

const sendJson = (response, status, body, headers = {}) => {
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    ...headers
  });
  response.end(JSON.stringify(body));
};

const getNewsVisitorId = (request) => {
  const cookie = (request.headers.cookie || '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${newsVisitorCookie}=`));
  const visitorId = cookie?.slice(newsVisitorCookie.length + 1);
  return visitorId && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(visitorId)
    ? visitorId
    : randomUUID();
};

const isSameOriginRequest = (request) => {
  if (request.headers['sec-fetch-site'] === 'cross-site') return false;
  const origin = request.headers.origin;
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    const forwardedProtocol = String(request.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const requestProtocol = request.socket.encrypted || forwardedProtocol === 'https' ? 'https:' : 'http:';
    return originUrl.host.toLowerCase() === String(request.headers.host || '').toLowerCase()
      && originUrl.protocol === requestProtocol;
  } catch {
    return false;
  }
};

const readNewsVisits = async () => {
  try {
    const data = JSON.parse(await fs.readFile(newsVisitsFile, 'utf8'));
    if (!Number.isSafeInteger(data.count) || data.count < 0
      || !data.visitors || typeof data.visitors !== 'object' || Array.isArray(data.visitors)) {
      throw new Error('NEWS_VISITS_DATA_INVALID');
    }
    for (const timestamp of Object.values(data.visitors)) {
      if (!Number.isSafeInteger(timestamp) || timestamp < 0) throw new Error('NEWS_VISITS_DATA_INVALID');
    }
    return data;
  } catch (error) {
    if (error.code === 'ENOENT') return { count: 0, visitors: {} };
    throw error;
  }
};

const registerNewsVisit = (visitorId) => {
  const operation = newsVisitsQueue.then(async () => {
    const data = await readNewsVisits();
    const now = Date.now();
    const cutoff = now - newsVisitWindow * 2;
    const visitorKey = createHash('sha256').update(visitorId).digest('hex');
    let changed = false;

    for (const [key, timestamp] of Object.entries(data.visitors)) {
      if (timestamp < cutoff) {
        delete data.visitors[key];
        changed = true;
      }
    }

    const lastVisit = data.visitors[visitorKey];
    if (lastVisit === undefined || now - lastVisit >= newsVisitWindow) {
      if (data.count === Number.MAX_SAFE_INTEGER) throw new Error('NEWS_VISITS_COUNT_LIMIT');
      data.count += 1;
      data.visitors[visitorKey] = now;
      changed = true;
    }

    if (changed) {
      await fs.mkdir(dirname(newsVisitsFile), { recursive: true });
      const temporaryFile = `${newsVisitsFile}.${process.pid}.tmp`;
      await fs.writeFile(temporaryFile, JSON.stringify(data), 'utf8');
      await fs.rename(temporaryFile, newsVisitsFile);
    }
    return data.count;
  });
  newsVisitsQueue = operation.catch(() => {});
  return operation;
};

const server = createServer(async (request, response) => {
  const pathname = (request.url || '').split('?')[0];
  if (request.method === 'GET' && pathname === '/api/news-visits') {
    if (!isSameOriginRequest(request)) {
      return sendJson(response, 403, { error: 'Solicitud externa no permitida.' }, { 'cache-control': 'no-store' });
    }
    const visitorId = getNewsVisitorId(request);
    try {
      const count = await registerNewsVisit(visitorId);
      const forwardedProtocol = String(request.headers['x-forwarded-proto'] || '').split(',')[0].trim();
      const secure = Boolean(request.socket.encrypted) || forwardedProtocol === 'https';
      const cookie = `${newsVisitorCookie}=${visitorId}; Max-Age=86400; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}`;
      return sendJson(response, 200, { count }, { 'set-cookie': cookie, 'cache-control': 'no-store' });
    } catch (error) {
      console.error('No se pudo registrar una visita a Noticias:', error);
      return sendJson(response, 500, { error: 'No se pudo registrar la visita.' }, { 'cache-control': 'no-store' });
    }
  }
  if (request.method === 'POST' && request.url === '/api/analyze-image') {
    try {
      const upload = await readUpload(request);
      return sendJson(response, 200, validateUpload(upload));
    } catch (error) {
      const messages = { TAMANO: 'La imagen supera el tamaño máximo de 10 MB.', RESOLUCION: 'La resolución mínima es de 512 × 512 píxeles.', IMAGEN_INVALIDA: 'El contenido no es una imagen PNG o JPEG válida.' };
      return sendJson(response, 400, { error: messages[error.message] || 'No se pudo validar la imagen.' });
    }
  }
  if (request.method !== 'GET') return sendJson(response, 405, { error: 'Método no permitido.' });
  const requested = request.url === '/' ? '/index.html' : request.url.split('?')[0];
  const safePath = normalize(requested).replace(/^([.][.][/\\])+/, '');
  const filePath = join(root, safePath);
  try {
    const stat = await fs.stat(filePath);
    if (!stat.isFile()) throw new Error('not-file');
    const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };
    response.writeHead(200, { 'content-type': `${types[extname(filePath)] || 'application/octet-stream'}; charset=utf-8` });
    createReadStream(filePath).pipe(response);
  } catch { sendJson(response, 404, { error: 'No encontrado.' }); }
});

server.listen(port, () => console.log(`Maledicta disponible en http://localhost:${port}`));
