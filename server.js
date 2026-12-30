const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const BLOCKED_FILES = new Set([
  'server.js',
  'package.json',
  'package-lock.json',
  'firestore.rules',
  'firebase-blueprint.json',
  '.firebaserc',
  '.gcloudignore'
]);

const FIRESTORE_PROJECT = 'dr-ahmed-hegazy';
const FIRESTORE_DB = 'dr-ahmed-hegazy-db';

async function getCloudRunAccessToken() {
  const res = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token', {
    headers: { 'Metadata-Flavor': 'Google' }
  });
  if (!res.ok) throw new Error('metadata token unavailable');
  const data = await res.json();
  return data.access_token;
}

function toFirestoreFields(obj) {
  const fields = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    if (typeof v === 'boolean') fields[k] = { booleanValue: v };
    else if (typeof v === 'number') fields[k] = { doubleValue: v };
    else fields[k] = { stringValue: String(v) };
  }
  return fields;
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > maxBytes) {
        reject(new Error('Body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  if (urlPath === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (urlPath === '/api/public/appointments' && req.method === 'POST') {
    try {
      const body = await readJsonBody(req);
      const id = String(body.id || `BK-${Math.floor(100000 + Math.random() * 900000)}`).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
      const name = String(body.name || '').trim().slice(0, 120);
      const phone = String(body.phone || '').trim().slice(0, 30);
      const branch = String(body.branch || '').trim().slice(0, 120);
      if (name.length < 2 || phone.length < 6 || branch.length < 2) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'بيانات الحجز غير مكتملة' }));
        return;
      }
      const payload = {
        id,
        ownerUid: 'public-web',
        createdAt: String(body.createdAt || new Date().toISOString().slice(0, 10)).slice(0, 40),
        name,
        phone,
        email: String(body.email || '').trim().slice(0, 320),
        branch,
        specialty: String(body.specialty || '').trim().slice(0, 120),
        preferredDate: String(body.preferredDate || '').trim().slice(0, 120),
        fee: String(body.fee || '500 ج.م').trim().slice(0, 120),
        notes: String(body.notes || '').trim().slice(0, 1000),
        companionName: String(body.companionName || '').trim().slice(0, 120),
        companionRelation: String(body.companionRelation || '').trim().slice(0, 80),
        companionPhone: String(body.companionPhone || '').trim().slice(0, 30),
        status: 'جديد'
      };
      const token = await getCloudRunAccessToken();
      const fsUrl = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT}/databases/${FIRESTORE_DB}/documents/appointments?documentId=${encodeURIComponent(id)}`;
      const fsRes = await fetch(fsUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ fields: toFirestoreFields(payload) })
      });
      if (!fsRes.ok) {
        const errText = await fsRes.text();
        console.error('Firestore public appointment write failed:', fsRes.status, errText);
        res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false, error: 'تعذر حفظ الحجز على السحابة' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, id }));
      return;
    } catch (e) {
      console.error('Public appointment API error:', e.message);
      res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: false, error: 'خطأ مؤقت في الخادم' }));
      return;
    }
  }

  let relPath = decodeURIComponent(urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
  if (relPath.includes('..') || relPath.startsWith('.') || BLOCKED_FILES.has(relPath)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  const fullPath = path.join(ROOT, relPath);
  if (!fullPath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    const cacheHeader = ext === '.html' || ext === '.js' || ext === '.css'
      ? 'no-cache'
      : 'public, max-age=86400';

    if (ext === '.mp4' && req.headers.range) {
      const parts = req.headers.range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': (end - start) + 1,
        'Content-Type': contentType
      });
      fs.createReadStream(fullPath, { start, end }).pipe(res);
      return;
    }

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': cacheHeader,
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(fullPath).pipe(res);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Dr. Ahmed Hegazy Clinic server listening on port ${PORT}`);
});
