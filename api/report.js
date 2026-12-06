const { norm, validNum, sha, ip, today, db, FieldValue, body, send } = require('../lib/util');
const IP_DAILY = 15, TOKEN_MAX = 20;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  try {
    const b = body(req);
    if (b.website) return send(res, 200, { ok: true });              // honeypot (bot)
    const n = norm(b.number), t = String(b.token || '');
    if (!validNum(n) || !/^[A-Za-z0-9]{16,64}$/.test(t)) return send(res, 400, { ok: false, error: 'bad' });
    const rh = sha('t:' + t), ih = sha('i:' + ip(req)), FV = FieldValue(), d = db();
    const repRef = d.collection('reports').doc(sha('r:' + n + ':' + rh));   // ek jon + ek number = ek doc (duplicate hoy na)
    const idxRef = d.collection('meta').doc('index');
    const ipRef = d.collection('limits').doc('ip_' + ih + '_' + today());
    const tokRef = d.collection('limits').doc('tok_' + rh);
    const r = await d.runTransaction(async tx => {
      const [rep, idx, ipd, tok] = await Promise.all([tx.get(repRef), tx.get(idxRef), tx.get(ipRef), tx.get(tokRef)]);
      const item = ((idx.exists && idx.data().items) || {})[n];
      if ((item && item.h) || rep.exists) return 'ok';              // hide kora ba age-i dewa number
      if ((ipd.exists ? ipd.data().n : 0) >= IP_DAILY || (tok.exists ? tok.data().n : 0) >= TOKEN_MAX) return 'limit';
      tx.set(repRef, { number: n, created_at: FV.serverTimestamp() });
      tx.set(idxRef, { items: { [n]: { c: FV.increment(1), t: Date.now() } } }, { merge: true });
      tx.set(ipRef, { n: FV.increment(1) }, { merge: true });
      tx.set(tokRef, { n: FV.increment(1) }, { merge: true });
      return 'ok';
    });
    if (r === 'limit') return send(res, 429, { ok: false, error: 'limit' });
    send(res, 200, { ok: true });
  } catch (e) { send(res, 500, { ok: false, error: 'server' }); }
};
