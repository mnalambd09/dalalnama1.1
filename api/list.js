const { db, send } = require('../lib/util');

module.exports = async (req, res) => {
  try {
    const min = Math.max(1, parseInt(process.env.MIN_PUBLIC, 10) || 1);
    const s = await db().collection('meta').doc('index').get();
    const items = (s.exists && s.data().items) || {};
    const rows = Object.entries(items).filter(([, x]) => !x.h && x.c >= min).map(([n, x]) => ({ n, count: x.c, t: x.t || 0 }));
    rows.sort((a, b) => b.count - a.count || b.t - a.t);
    send(res, 200, { list: rows.slice(0, 500).map(({ n, count }) => ({ n, count })) });
  } catch (e) { send(res, 500, { error: 'server' }); }
};
