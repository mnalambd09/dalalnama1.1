const { norm, validNum, db, FieldValue, body, send, isAdmin } = require('../lib/util');

module.exports = async (req, res) => {
  if (!isAdmin(req)) return send(res, 401, { ok: false });
  try {
    const d = db(), idxRef = d.collection('meta').doc('index');
    if (req.method === 'GET') {
      const [s, ds] = await Promise.all([idxRef.get(), d.collection('disputes').orderBy('created_at', 'desc').limit(200).get()]);
      const items = (s.exists && s.data().items) || {};
      const all = Object.entries(items).map(([number, x]) => ({ number, cnt: x.c || 0, t: x.t || 0, h: !!x.h })).sort((a, b) => b.t - a.t);
      const disputes = [];
      ds.forEach(doc => { const x = doc.data(); disputes.push({ id: doc.id, number: x.number, reason: x.reason, contact: x.contact, created_at: x.created_at ? x.created_at.toDate().toISOString() : null }); });
      return send(res, 200, { numbers: all.map(({ number, cnt }) => ({ number, cnt })), blocked: all.filter(x => x.h).map(x => x.number), disputes });
    }
    if (req.method !== 'POST') return send(res, 405, { ok: false });
    const b = body(req), a = b.action, n = norm(b.number), FV = FieldValue();
    if (['hide', 'unhide', 'delete'].includes(a) && !validNum(n)) return send(res, 400, { ok: false });
    if (a === 'hide') await idxRef.set({ items: { [n]: { h: true } } }, { merge: true });
    else if (a === 'unhide') await idxRef.set({ items: { [n]: { h: false } } }, { merge: true });
    else if (a === 'delete') {
      const qs = await d.collection('reports').where('number', '==', n).get();
      let batch = d.batch(), c = 0;
      for (const doc of qs.docs) { batch.delete(doc.ref); if (++c % 400 === 0) { await batch.commit(); batch = d.batch(); } }
      batch.set(idxRef, { items: { [n]: FV.delete() } }, { merge: true });
      await batch.commit();
    } else if (a === 'resolve') {
      const id = String(b.id || '');
      if (!/^[A-Za-z0-9]{10,40}$/.test(id)) return send(res, 400, { ok: false });
      await d.collection('disputes').doc(id).delete();
    } else return send(res, 400, { ok: false });
    send(res, 200, { ok: true });
  } catch (e) { send(res, 500, { ok: false, error: 'server' }); }
};
