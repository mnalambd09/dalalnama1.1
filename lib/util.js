const crypto = require('crypto');
const admin = require('firebase-admin');

function norm(x) {
  let d = String(x || '').replace(/[\u09E6-\u09EF]/g, c => String(c.charCodeAt(0) - 0x09E6)).replace(/\D/g, '');
  if (d.startsWith('880') && d.length === 13) d = '0' + d.slice(3);
  if (d.length === 10 && d[0] === '1') d = '0' + d;
  return d;
}
const validNum = d => /^\d{8,15}$/.test(d);
const sha = s => crypto.createHash('sha256').update((process.env.HASH_SALT || '') + s).digest('hex');
const ip = req => String(req.headers['x-forwarded-for'] || (req.socket && req.socket.remoteAddress) || '').split(',')[0].trim();
const today = () => new Date().toISOString().slice(0, 10);

// FIREBASE_SERVICE_ACCOUNT = service account JSON (pura text) ba tar base64
function db() {
  if (!admin.apps.length) {
    let raw = process.env.FIREBASE_SERVICE_ACCOUNT || '';
    if (raw && raw.trim()[0] !== '{') raw = Buffer.from(raw, 'base64').toString('utf8');
    const sa = JSON.parse(raw);
    sa.private_key = String(sa.private_key).replace(/\\n/g, '\n');
    admin.initializeApp({ credential: admin.credential.cert(sa) });
  }
  return admin.firestore();
}
const FieldValue = () => admin.firestore.FieldValue;

function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  return b && typeof b === 'object' ? b : {};
}
function send(res, code, obj) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(code).json(obj);
}
function isAdmin(req) {
  const k = String(req.headers['x-admin-key'] || ''), p = process.env.ADMIN_PASSWORD || '';
  if (!p || !k) return false;
  const h = s => crypto.createHash('sha256').update(s).digest();
  return crypto.timingSafeEqual(h(k), h(p));
}
module.exports = { norm, validNum, sha, ip, today, db, FieldValue, body, send, isAdmin };
