const { norm, validNum, sha, ip, today, db, FieldValue, body, send } = require('../lib/util');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return send(res, 405, { ok: false });
  try {
    const b = body(req);
    if (b.website) return send(res, 200, { ok: true });
    const n = norm(b.number), reason = String(b.reason || '').trim().slice(0, 300), contact = String(b.contact || '').trim().slice(0, 100);
    if (!validNum(n) || !reason) return send(res, 400, { ok: false, error: 'bad' });
    const FV = FieldValue(), d = db();
    const lim = d.collection('limits').doc('dsp_' + sha('i:' + ip(req)) + '_' + today());
    const ok = await d.runTransaction(async tx => {
      const s = await tx.get(lim);
      if ((s.exists ? s.data().n : 0) >= 5) return false;
      tx.set(lim, { n: FV.increment(1) }, { merge: true });
      tx.set(d.collection('disputes').doc(), { number: n, reason, contact, created_at: FV.serverTimestamp() });
      return true;
    });
    if (!ok) return send(res, 429, { ok: false, error: 'limit' });
    send(res, 200, { ok: true });
  } catch (e) { send(res, 500, { ok: false, error: 'server' }); }
};
